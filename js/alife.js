/* ---------- Altanuur: everything that's alive, and what's on the road ----------
   Fetched when you come near, last of the country's scripts. The bodies are carved the way Tortanya's are (js/ttwild.js, which this country fetches
   as well): a horse, a camel with two humps, a sheep, a goat, a marmot and a crane. Everybody's day is worked out from the shared clock, so both
   riders see the same horse in the same place. What they do about you is a few metres on top of that. The exception is ALRUN: herds that graze beside
   the long road and run along with whoever comes by, worked out from where both riders are.
     ALHERD       the rounds: {k, n, e, no (km), R how far they roam, r how far they spread, v, act}
     alAnimalAt(a,t)  where animal a is at time t, whether or not it's drawn: ALN.x .z .yaw .v
     ALBK         what each kind does with itself
   Then the eagles, and the traffic: an old lorry and a round-nosed van (THV in js/ttcars.js has the tools). */
const alT=()=>clockS();
/* ================= bodies ================= */
/* small, thick in the neck, big in the head, and warm */
function alHorseBody(){const s=new TwSoft(),H=.78;s.on({}).limb([0,1.04,-.36],[0,1.05,.42],.270,.275,.14).egg([0,.97,.04],[.290,.29,.50],.12).egg([0,1.07,.44],[.250,.265,.27],.12).egg([0,1.03,-.44],[.215,.29,.22],.12);
  twLegs(s,{H,K:.41,x:.150,f:-.46,b:.50,r:.056,ank:.80,th:2.7,sh:2.0,ft:.105,hock:.09,back:.06,hoof:0x26201c,sock:1});
  s.on({h:.5}).limb([0,1.14,-.50],[0,1.33,-.73],.205,.170,.12);s.on({h:.9}).limb([0,1.33,-.73],[0,1.50,-.91],.165,.130,.10);
  dmHead4(s,[0,1.555,-.98],-.66,{s:1.36,l:1.04,head(s,v){for(const e of[-1,1])s.on({h:1,e:e*.7}).chain([v(e*.042,.070,.030),v(e*.056,.120,.040),v(e*.058,.165,.036)],[.024,.029,.008],.02);
    s.bit({h:1},p=>{for(let i=0;i<9;i++)p.tube(s.P(v((i%3-1)*.018,.085,.02-i*.006)),s.P(v((i%3-1)*.030,.035-.012*(i%2),-.115-i*.004)),.020,.006,4,0xffffff);},{coat:1,d:1});}});
  /* the mane: half of it stands up and the rest has given in */
  {const A=[[0,1.32,-.40],[0,1.49,-.64],[0,1.63,-.84],[0,1.69,-.94]];for(let i=0;i<34;i++){const u=i/34*3,k=Math.min(2,Math.floor(u)),t=u-k,sd=i%4?1:-.4;s.bit({h:lerp(.42,1,Math.min(1,i/27))},p=>{const y=lerp(A[k][1],A[k+1][1],t),z=lerp(A[k][2],A[k+1][2],t);p.tube([0,y-.05,z-.02],[sd*.045,y+.055,z+.03],.026,.022,4,0xffffff);p.tube([sd*.045,y+.055,z+.03],[sd*.150,y-.10-.05*(i%3),z+.05],.022,.004,4,0xffffff);},{coat:1,d:1});}}
  s.on({t:.4,d:1}).limb([0,1.20,.68],[0,1.03,.80],.045,.040,.03);s.bit({t:.8},p=>{for(let i=0;i<14;i++){const a=i*.9;p.tube([Math.sin(a)*.02,1.10,.77],[Math.sin(a)*.055,.72,.84+Math.cos(a)*.04],.024,.022,4,0xffffff);p.tube([Math.sin(a)*.055,.72,.84+Math.cos(a)*.04],[Math.sin(a)*.045,.22+.06*(i%4),.86+Math.cos(a)*.04],.022,.004,4,0xffffff);}},{coat:1,d:1});
  return{s,S:.030,o:{py:1.14,pz:-.46,hip:H,knee:.41,fz:-.46,bz:.50,tail:[1.20,.68,.05,2.6],ear:[.07,-.95,.6,.04],eye:.022,grain:60,rough:.22,gloss:16},
   paint(x,y,z,nx,ny,nz,m,out){/* dark below the knee, a line down the back, a paler belly and nose */out[0]=clamp(Math.max(m.d*.9,m.l>.5?smooth(.50,.30,y)*.9:0,Math.abs(x)<.03&&ny>.7&&m.h<.3?.8:0)+.10*vnoise(x*9+4,z*7+y*5),0,1);out[1]=Math.max(smooth(-.45,-.9,ny)*(y>.6&&m.h<.3?.55:0),m.h>.9?smooth(1.42,1.30,y)*.7:0);}};}
/* two humps, one opinion */
function alCamelBody(){const s=new TwSoft(),H=1.14;s.on({}).limb([0,1.42,-.55],[0,1.44,.52],.330,.300,.2).egg([0,1.30,-.05],[.36,.36,.66],.18).egg([0,1.40,.56],[.27,.30,.28],.15).egg([0,1.34,-.62],[.27,.36,.26],.15);
  s.on({}).egg([0,1.80,-.34],[.150,.30,.19],.16).egg([0,1.80,.30],[.150,.31,.20],.16);s.on({d:1}).egg([0,2.06,-.35],[.085,.10,.11],.06).egg([.02,2.07,.30],[.085,.10,.11],.06);
  twLegs(s,{H,K:.62,x:.175,f:-.58,b:.54,r:.064,ank:.78,th:2.6,sh:2.3,ft:.075,hock:.06,back:.03,paw:1});
  /* breeches of long hair at the top of the front legs */for(const e of[-1,1]){s.on({l:.35,leg:e>0?1:0,d:.85}).egg([e*.19,1.06,-.58],[.115,.22,.15],.08);}
  s.on({h:.25}).limb([0,1.36,-.74],[0,1.10,-1.08],.205,.150,.14);s.on({h:.6}).limb([0,1.10,-1.08],[0,1.24,-1.36],.150,.125,.10);s.on({h:.9}).limb([0,1.24,-1.36],[0,1.70,-1.52],.125,.100,.08);
  /* and a beard the whole way down */for(const[y,z,r,h]of[[1.02,-.98,.10,.3],[.98,-1.16,.11,.5],[1.08,-1.36,.10,.7],[1.28,-1.50,.085,.85],[1.48,-1.58,.07,.9]])s.on({h,d:.9}).egg([0,y,z],[r*.75,r*1.35,r*1.1],.05);
  dmHead4(s,[0,1.80,-1.58],-.20,{s:1.22,l:1.15,head(s,v){for(const e of[-1,1])s.on({h:1,e:e*.6}).chain([v(e*.055,.060,.040),v(e*.082,.090,.055),v(e*.090,.115,.055)],[.022,.026,.010],.02);s.on({h:1,d:.9}).egg(v(0,.095,.020),v(.062,.045,.070),.03);}});
  s.on({t:.5}).limb([0,1.46,.80],[0,1.16,.90],.030,.022,.03);s.bit({t:1},p=>{for(let i=0;i<7;i++)p.tube([0,1.18,.90],[Math.sin(i)*.035,.90+.03*(i%3),.91+Math.cos(i)*.03],.012,.004,4,0xffffff);},{coat:1,d:1});
  return{s,S:.036,o:{gait:'pace',py:1.40,pz:-.72,hip:H,knee:.62,fz:-.58,bz:.54,tail:[1.46,.80,.05,3],ear:[.08,-1.53,.5,.05],eye:.022,grain:26,rough:.42,gloss:6},
   paint(x,y,z,nx,ny,nz,m,out){out[0]=clamp(m.d+.35*vnoise(x*6+2,z*5+y*4)-.1,0,1);out[1]=smooth(-.4,-.9,ny)*(y>.9&&m.h<.3?.4:0)+(m.l>.7?.25:0);}};}
/* a cushion on legs; and the other sort, with horns, that got into the cushions */
function alSheepBody(goat){const s=new TwSoft(),H=goat?.46:.40,y=goat?.60:.56;s.on({}).limb([0,y,-.22],[0,y+.01,.26],goat?.165:.215,goat?.170:.225,.1).egg([0,y-.02,.02],goat?[.180,.20,.36]:[.250,.235,.40],.09);
  if(goat)for(const e of[-1,1])for(const z of[-.24,-.02,.22])s.on({d:.35}).egg([e*.11,y-.19,z],[.070,.13,.13],.05);
  twLegs(s,{H,K:.23,x:.095,f:-.24,b:.28,r:.026,ank:.80,th:goat?2.9:2.6,sh:2.2,ft:.055,hock:.08,back:.04,hoof:0x1c1614,split:1,sock:goat?.3:1});
  s.on({h:.5,d:goat?.2:0}).limb([0,y+.08,-.28],[0,y+.24,-.40],goat?.095:.120,goat?.075:.095,.07);
  dmHead4(s,goat?[0,.915,-.475]:[0,.850,-.455],-.42,{s:goat?.64:.70,l:.92,head(s,v){s.on({h:1,d:goat?.2:1}).egg(v(0,0,-.03),v(.074,.080,.110),.03);for(const e of[-1,1]){s.on({h:1,e:e*.9,d:goat?.2:1}).chain([v(e*.066,.034,.030),v(e*.130,.010,.045),v(e*.170,-.035,.045)],[.022,.030,.010],.015);
    if(goat)s.bit({h:1},(p,at)=>{const T=[];for(let i=0;i<=8;i++){const u=i/8;T.push(at(v(e*(.034+.060*u),.078+.30*Math.sin(u*1.45),.010+.230*(1-Math.cos(u*1.6)))));}for(let i=1;i<=8;i++)p.tube(T[i-1],T[i],lerp(.020,.005,(i-1)/8),lerp(.020,.005,i/8),7,i%2?0x5a4c3a:0x46392c,i===8);});}
    if(goat)s.bit({h:1},p=>{for(let i=0;i<5;i++)p.tube(s.P(v(0,-.085,-.20)),s.P(v((i-2)*.012,-.21,-.20)),.012,.003,4,0xffffff);},{coat:1,d:.4});}});
  /* the tail: a goat's goes up, a sheep's is where it keeps the winter */
  if(goat)s.on({t:.8}).limb([0,y+.12,.40],[0,y+.22,.46],.030,.014,.02);else s.on({t:.3}).egg([0,y-.02,.46],[.120,.130,.060],.05);
  return{s,S:goat?.0215:.0235,o:{py:y+.07,pz:-.28,hip:H,knee:.23,fz:-.24,bz:.28,tail:[y+.10,.38,.02,6],ear:[.06,-.45,.7,.05],eye:.012,grain:goat?60:44,rough:goat?.30:.44,gloss:5},
   paint(x,yy,z,nx,ny,nz,m,out){out[0]=clamp(m.d+(goat?.5*vnoise(x*5+3,z*4+yy*3)-.15:m.l>.6?.8:0),0,1);out[1]=goat?0:.25*smooth(.2,.9,ny);}};}
/* stood up like somebody waiting for a bus */
function alMarmotBody(){const s=new TwSoft();s.on({}).egg([0,.15,.03],[.095,.125,.090],.04).egg([0,.26,.0],[.072,.10,.066],.04).egg([0,.05,.07],[.09,.05,.10],.03);s.on({h:.7}).egg([0,.355,-.015],[.056,.060,.058],.03);s.on({h:1}).egg([0,.405,-.035],[.052,.046,.066],.02).egg([0,.390,-.085],[.032,.027,.034],.02);
  for(const e of[-1,1]){twEye(s,[e*.040,.420,-.062],.008,0x120c08,e);s.on({h:1,d:.5}).egg([e*.044,.445,-.012],[.012,.014,.009],.005);s.on({}).limb([e*.055,.27,-.045],[e*.030,.215,-.085],.020,.015,.015);s.on({d:.8}).egg([e*.028,.208,-.092],[.012,.012,.016],.006);s.on({d:.5}).egg([e*.055,.018,-.03],[.026,.018,.055],.015);}s.bit({h:1},p=>twE(p,[0,.397,-.117],[.010,.008,.006],0x140e0a));s.on({t:.6,d:.7}).limb([0,.05,.13],[0,.045,.26],.030,.026,.02);
  return{s,S:.0125,o:{py:.33,pz:0,hip:.06,knee:.03,fz:0,bz:0,tail:[.05,.13,.01,3],ear:[.044,-.01,0,0],eye:.008,grain:110,rough:.34,gloss:8},paint(x,y,z,nx,ny,nz,m,out){out[0]=clamp(m.d+.35*vnoise(x*30+2,z*30+y*20)+(m.h>.9&&ny>.4?.4:0),0,1);out[1]=smooth(-.2,-.8,nz)*(y<.34&&y>.06?.7:0);}};}
/* grey, with a black neck, a red hat and its best tail on */
function alCraneBody(){const s=new TwSoft(),y=.90;s.on({}).egg([0,y,.02],[.105,.118,.215],.05,.28);{const C=dmSoftCurve([[0,y+.05,-.14],[0,y+.15,-.235],[0,y+.36,-.225],[0,y+.50,-.240]],[.060,.036,.025,.027],3),n=C.length-1;for(let i=1;i<=n;i++){s.on({h:clamp((i-.5)/n*1.25,0,1),d:1});s.limb(C[i-1][0],C[i][0],C[i-1][1],C[i][1],i<3?.04:.012);}}s.on({h:1,d:1}).egg([0,y+.520,-.262],[.030,.030,.046],.02);
  s.bit({h:1},p=>{p.tube([0,y+.515,-.300],[0,y+.500,-.440],.014,.003,7,0x8a8468,true);twE(p,[0,y+.548,-.262],[.021,.010,.026],0xc8281e);for(const e of[-1,1]){twE(p,[e*.0275,y+.525,-.275],[.005,.007,.007],0xd8622a);twE(p,[e*.0310,y+.525,-.276],[.003,.004,.004],0x080606);p.tube([e*.024,y+.530,-.245],[e*.020,y+.40,-.222],.012,.006,5,0xe8e6de);}});
  s.bit({t:.3},p=>{for(let i=0;i<11;i++){const a=(i/10-.5)*1.7;p.tube([Math.sin(a)*.05,y+.05,.16],[Math.sin(a)*.13,y+.055+.05*Math.cos(a*2),.30],.022,.020,4,0x6a6c70);p.tube([Math.sin(a)*.13,y+.055+.05*Math.cos(a*2),.30],[Math.sin(a)*.15,y-.16-.04*(i%3),.40],.020,.004,4,0x34363a);}});
  for(const e of[-1,1]){const x=e*.036,leg=e>0?1:0;s.bit({l:1,leg},p=>{p.tube([x,y-.08,.02],[x,.48,.01],.020,.0095,7,0x2c2c2e);twE(p,[x,.47,.01],[.013,.018,.013],0x3a3a3c);p.tube([x,.47,.01],[x,.01,.03],.0085,.0075,7,0x2c2c2e);for(const a of[-.5,0,.5,3.1])p.tube([x,.012,.03],[x-Math.sin(a)*.08,.005,.03-Math.cos(a)*.09],.006,.004,5,0x2c2c2e);});}
  return{s,S:.0155,o:{gait:'two',py:y+.08,pz:-.16,hip:.82,knee:.47,fz:.02,bz:.02,tail:[y,.2,.01,1],eye:.006,grain:110,rough:.16},paint(x,yy,z,nx,ny,nz,m,out){out[0]=m.d;out[1]=m.d>.4?0:.2;}};}
TWGAIT.pace=[0,3.1416,.45,3.59];TWGAIT.gallop=[0,.70,3.05,3.70];
/* mostly skirt. Short in the leg, high in the shoulder, and the horns go out and then think better of it */
function alYakBody(){const s=new TwSoft(),H=.66;s.on({}).limb([0,1.06,-.50],[0,1.00,.52],.345,.315,.16).egg([0,1.28,-.44],[.215,.25,.34],.16).egg([0,.94,.02],[.355,.33,.62],.14).egg([0,1.00,.58],[.285,.31,.26],.14);
  for(const e of[-1,1])for(const[z,r,y]of[[-.52,.20,.62],[-.24,.21,.55],[.06,.22,.53],[.36,.21,.56],[.60,.17,.66]])s.on({d:.55}).egg([e*.235,y,z],[.115,.27,r],.08);
  twLegs(s,{H,K:.33,x:.165,f:-.54,b:.54,r:.066,ank:.90,th:2.5,sh:2.3,ft:.105,hock:.05,back:.04,hoof:0x1a1614,split:1,sock:.4});
  s.on({h:.4}).limb([0,1.06,-.66],[0,.98,-.98],.270,.205,.14);s.on({h:.6,d:.7}).egg([0,.78,-.86],[.120,.20,.17],.08);
  dmHead4(s,[0,.985,-1.10],-.52,{s:1.62,l:1.05,head(s,v){s.on({h:1,d:.6}).egg(v(0,.070,-.010),v(.080,.050,.070),.04);for(const e of[-1,1]){s.on({h:1,e:e*.8,d:.5}).chain([v(e*.078,.030,.030),v(e*.140,.006,.050),v(e*.176,-.026,.052)],[.022,.030,.010],.015);
    s.bit({h:1},(p,at)=>{const T=[];for(let i=0;i<=9;i++){const u=i/9;T.push(at(v(e*(.050+.190*Math.sin(u*1.75)),.070+.235*u*u+.02*u,.020-.055*Math.sin(u*3.0))));}for(let i=1;i<=9;i++)p.tube(T[i-1],T[i],lerp(.030,.005,(i-1)/9),lerp(.030,.005,i/9),8,i>6?0x2a2420:i>3?0x6a6054:0x8c8272,i===9);});}}});
  /* a fringe */s.bit({h:1},p=>{for(let i=0;i<12;i++){const x=(i/11-.5)*.15;p.tube(s.P([x,1.15,-1.13]),s.P([x*1.25,1.02-.03*(i%3),-1.245]),.022,.006,4,0xffffff);}},{coat:1,d:.8});
  /* and a tail that belongs on something faster */s.on({t:.4,d:.6}).limb([0,1.10,.80],[0,.92,.93],.040,.036,.03);s.bit({t:.8},p=>{for(let i=0;i<16;i++){const a=i*.9;p.tube([Math.sin(a)*.02,.96,.90],[Math.sin(a)*.085,.62,.97+Math.cos(a)*.05],.032,.030,4,0xffffff);p.tube([Math.sin(a)*.085,.62,.97+Math.cos(a)*.05],[Math.sin(a)*.060,.20+.06*(i%4),.97+Math.cos(a)*.04],.030,.005,4,0xffffff);}},{coat:1,d:.5});
  /* the skirt itself, hanging */for(const e of[-1,1])s.bit({},p=>{for(let i=0;i<34;i++){const z=-.66+i*.040,y=.62+.05*Math.sin(i*1.7);p.tube([e*(.30+.02*Math.sin(i)),y+.10,z],[e*(.315+.03*Math.sin(i*2.3)),.30+.05*(i%3),z+.03*Math.sin(i*1.1)],.034,.006,4,0xffffff);}},{coat:1,d:.7});
  return{s,S:.036,o:{py:1.02,pz:-.70,hip:H,knee:.33,fz:-.54,bz:.54,tail:[1.10,.80,.05,2.4],ear:[.09,-1.08,.7,.05],eye:.020,grain:34,rough:.46,gloss:5},
   paint(x,y,z,nx,ny,nz,m,out){out[0]=clamp(m.d*.7+.30*vnoise(x*6+2,z*5+y*4)-.05,0,1);out[1]=m.h>.9?smooth(1.00,.90,y)*.32:0;}};}
Object.assign(TWK,{
  alyak:{mk:alYakBody,size:1.06,n:[6,12,18],at:[24,95,950],r:.72,D:1.15,amp:.36,col:[[.085,.062,.050,1,.030,.024,.022,1],[.150,.095,.062,1,.055,.036,.028,1],[.060,.055,.055,1,.022,.020,.021,1],[.46,.42,.37,1,.10,.075,.060,1],[.215,.150,.100,1,.070,.046,.034,1]]},
  alhorse:{mk:alHorseBody,size:1.02,n:[7,20,46],at:[28,115,1500],r:.6,D:1.5,amp:.42,col:[[.42,.235,.12,1,.055,.045,.04,1],[.62,.46,.27,1,.11,.08,.055,1],[.50,.27,.13,1,.40,.215,.10,1],[.60,.585,.56,1,.72,.71,.68,.6],[.12,.10,.09,1,.045,.04,.04,.4],[.70,.55,.34,1,.80,.70,.52,1],[.33,.20,.12,1,.06,.05,.045,1]]},
  alcamel:{mk:alCamelBody,size:1.02,n:[4,8,14],at:[34,130,1300],r:.8,D:2.2,amp:.34,col:[[.60,.43,.25,1,.34,.215,.115,.7],[.66,.50,.31,1,.40,.26,.14,.7],[.52,.36,.21,1,.28,.175,.10,.6]]},
  alsheep:{mk:()=>alSheepBody(false),size:1.0,n:[8,24,60],at:[16,60,700],r:.35,D:.8,amp:.42,col:[[.80,.76,.66,1,.10,.085,.075,1],[.84,.80,.71,1,.30,.19,.11,1],[.76,.70,.60,1,.12,.10,.09,1],[.40,.31,.23,1,.10,.08,.07,.4]]},
  algoat:{mk:()=>alSheepBody(true),size:1.0,n:[5,12,26],at:[16,60,600],r:.32,D:.85,amp:.44,col:[[.78,.74,.66,1,.30,.24,.18,1],[.30,.25,.21,1,.72,.68,.60,1],[.50,.35,.22,1,.12,.10,.09,1]]},
  almarmot:{mk:alMarmotBody,size:1.15,n:[5,8,10],at:[11,34,150],r:.12,col:[[.56,.42,.25,1,.26,.18,.11,.8],[.50,.37,.22,1,.22,.15,.10,.8]]},
  alcrane:{mk:alCraneBody,size:1.12,n:[5,10,16],at:[18,60,700],r:.3,D:.75,amp:.34,col:[[.62,.635,.65,1,.085,.085,.09,1]]}});
/* the same horses with their legs going the other way about it */
TWK.alrun={...TWK.alhorse,D:4.4,amp:.86,n:[7,16,24]};
function alRunLegs(){const K=TWK.alhorse,R=TWK.alrun;if(R.im||!K.im)return!!R.im;const M=twFur('alrun',{...K.o,gait:'gallop'});R.im=K.im.map((m,i)=>twInst(m.geometry,M,R.n[i],i<2));R.o=K.o;return true;}
const ALBK={alhorse:{nod:1.28,step:5,run:8,shy:1,len:1.2,h:1.3},alcamel:{nod:1.05,step:6,run:4,shy:.6,len:1.5,h:1.9},alsheep:{nod:1.0,step:3,run:4.5,shy:.9,len:.7,h:.7},algoat:{nod:1.15,step:4,run:5,shy:.9,len:.7,h:.8},alyak:{nod:.62,step:3,run:3,shy:.5,len:1.7,h:1.2},alcrane:{nod:1.7,step:3,run:2.5,shy:.8,len:.4,h:1.2}};

/* ================= the rounds ================= */
const ALHERD=[
  {k:'alhorse',n:11,e:34.6,no:29.35,R:420,r:26,v:1.5},{k:'alhorse',n:9,e:38.9,no:26.4,R:380,r:24,v:1.5},{k:'alhorse',n:12,e:42.0,no:29.2,R:330,r:26,v:1.5},{k:'alhorse',n:8,e:50.4,no:29.3,R:300,r:22,v:1.5},
  {k:'alcamel',n:5,e:43.95,no:30.75,R:150,r:14,v:1.1,named:'Reason'},{k:'alcamel',n:7,e:46.1,no:28.6,R:260,r:20,v:1.1},{k:'alcamel',n:6,e:51.05,no:32.35,R:240,r:18,v:1.1},{k:'alcamel',n:5,e:36.2,no:25.8,R:260,r:16,v:1.1},
  {k:'alsheep',goats:6,n:24,e:37.9,no:27.75,R:210,r:17,v:.9,man:0x8a3a3a},{k:'alsheep',goats:8,n:26,e:42.7,no:30.95,R:200,r:18,v:.9,man:0x2f5f7a},{k:'alsheep',goats:7,n:24,e:49.0,no:27.55,R:230,r:17,v:.9,man:0x3f7a5a},{k:'alsheep',goats:4,n:18,e:33.4,no:28.85,R:180,r:15,v:.9,man:0x9a6a2c},
  /* the big ones, beside the Gathering (js/algather.js) */{k:'alyak',n:9,e:(GA.x-150)/1000,no:-(GA.z+66)/1000,R:64,r:13,v:.6},
  {k:'alcrane',n:11,e:ALTARN.x/1000,no:-ALTARN.z/1000,wade:1,R:0,r:20,v:.4}];
const alH=(i,j)=>hash2(i*31+7,j*17+3),ALN={x:0,z:0,yaw:0,v:0},ALST={L:[],near:[],t:0,on:false,ms:0};
const alClear=(x,z,m)=>{if(alEdge(x,z)<m||alWaterD(x,z)<4||alOnSalt(x,z)||alBldAt(x,z,4)||PADS_NEAR(x,z,6))return false;alRaw(x,z);return ALF.cut>1.5&&ALF.e>6&&ALF.sand<.5;};
/* four or five stops, and straight walks between them that don't cross a road. A round takes two of the game's days */
function*alRound(h){const cx=h.e*1000,cz=-h.no*1000;h.T=2*DAYS;h.S=[];if(h.wade){h.S.push([cx,cz]);return;}let k=0;const far=(a,b)=>{const L=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(L/14);for(let i=0;i<=n;i++)if(!alClear(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n),h.r*.55+5))return false;return true;};
  for(let n=0;n<160&&h.S.length<5;n++){const a=alH(n,h.id*7+1)*6.283,q=Math.sqrt(alH(n,h.id*7+2))*h.R,p=[cx+Math.cos(a)*q,cz+Math.sin(a)*q];if(n%6===5)yield;if(!alClear(p[0],p[1],h.r+6))continue;const l=h.S[h.S.length-1];if(l&&(Math.hypot(p[0]-l[0],p[1]-l[1])<h.R*.35||!far(l,p)))continue;h.S.push(p);}
  while(h.S.length>1&&!far(h.S[h.S.length-1],h.S[0]))h.S.pop();if(!h.S.length)h.dead=true;
  const N=h.S.length;let L=0;h.L=h.S.map((p,i)=>{const q=h.S[(i+1)%N],l=Math.hypot(q[0]-p[0],q[1]-p[1]);L+=l;return l;});const rest=(h.T-L/h.v)/N;h.at=[];let t=0;for(let i=0;i<N;i++){h.at.push(t);t+=rest+h.L[i]/h.v;}h.rest=rest;}
alLater(function*(){ALHERD.forEach((h,i)=>h.id=i);for(const h of ALHERD){yield*alRound(h);if(h.dead)continue;h.A=[];for(let i=0;i<h.n;i++){const q=alH(i,h.id*3+1),kind=h.goats&&i>=h.n-h.goats?'algoat':h.k,a={h,i,k:kind,q,ph:q*6.283,c:twCoat(kind,alH(i,h.id+40)),s:h.named&&!i?1.12:kind==='alhorse'&&i%5===4?.66:.92+.14*q,u:(alH(i,h.id*5+9)-.5)*2,w:(alH(i,h.id*5+13)-.5)*2,ox:0,oz:0,nod:0,turn:0,amp:0,wp:q*6,lid:0};
      if(h.wade){/* along the edge, up to the knee */const an=i/h.n*2.4+.5+q*.2;a.an=an;let r=.6;for(;r<1.4;r+=.02){alRaw(h.S[0][0]+Math.cos(an)*ALTARN.rx*r,h.S[0][1]+Math.sin(an)*ALTARN.rz*r);if(ALF.tarn<7)break;}a.bx=h.S[0][0]+Math.cos(an)*ALTARN.rx*r;a.bz=h.S[0][1]+Math.sin(an)*ALTARN.rz*r;}h.A.push(a);}
    if(h.man!==undefined)h.rider={h,i:97,k:'alhorse',q:.3,ph:h.id,c:twCoat('alhorse',alH(5,h.id)),s:.98,u:0,w:0,ox:0,oz:0,nod:0,turn:0,amp:0,wp:0,lid:0,man:true};ALST.L.push(h);yield;}
  /* somebody to sit on each of the herders' horses */
  const M=ALST.L.filter(h=>h.rider),r=mulberry(771);ALST.men=crowd(BODY.coat,pplMat,M.length+6);ALST.men.count=0;M.forEach((h,i)=>{h.rider.n=i;h.rider.look=look(r,{cold:true,kind:'coat',x:0,y:0,z:0,yaw:0,pose:0,top:h.man,leg:0x2f2924,hair:0x1a1512,skin:.42});});scene.add(ALST.men);ALST.on=true;});
/* where one of them is at a time. (A shared answer: read it before you ask again) */
function alSpotAt(a,t,o){const h=a.h;if(h.wade){const s=(t+a.ph*60)/26,i=Math.floor(s),f=smooth(0,.3,s-i),g=j=>[(alH(j,a.i*3+1)-.5)*7,(alH(j,a.i*3+2)-.5)*7],p=g(i-1),q=g(i);o.x=a.bx+lerp(p[0],q[0],f);o.z=a.bz+lerp(p[1],q[1],f);return o;}
  const N=h.S.length;let u=((t-Math.abs(a.u)*9-(a.man?6:0))%h.T+h.T)%h.T,k=N-1;while(k>0&&h.at[k]>u)k--;const p=h.S[k],q=h.S[(k+1)%N],m=N>1?clamp((u-h.at[k]-h.rest)*h.v/(h.L[k]||1),0,1):0;let x=lerp(p[0],q[0],m),z=lerp(p[1],q[1],m);
  if(a.man){/* round the outside of them, slowly, keeping an eye on things */const w=t*.028+h.id;o.x=x+Math.cos(w)*(h.r+9);o.z=z+Math.sin(w)*(h.r+9);return o;}
  /* a place in the herd that changes a mouthful at a time */
  const B=ALBK[a.k],P_=22+a.q*14,s=(t+a.ph*40)/P_,i=Math.floor(s),f=smooth(0,Math.min(.6,B.step/h.v/P_*1.3),s-i),g=j=>[(alH(j,a.i*3+1+h.id)-.5)*2*B.step,(alH(j,a.i*3+2+h.id)-.5)*2*B.step],c=g(i-1),d=g(i),R=h.r*.8;o.x=x+a.u*R+lerp(c[0],d[0],f);o.z=z+a.w*R+lerp(c[1],d[1],f);return o;}
const _aN1={x:0,z:0},_none=[];
function alAnimalAt(a,t){const O=ALN;alSpotAt(a,t,O);alSpotAt(a,t+.6,_aN1);const dx=_aN1.x-O.x,dz=_aN1.z-O.z;O.v=Math.hypot(dx,dz)/.6;O.yaw=O.v>.06?Math.atan2(-dx,-dz):9;return O;}

/* ================= herds that run along with you ================= */
/* e,no: where they're usually to be found, beside road r; side: which side of it; at most m metres each way */
const ALRUN=[{r:'AN2',e:33.3,no:28.45,side:1,n:9,m:620},{r:'AN1',e:38.35,no:27.55,side:-1,n:12,m:560},{r:'AN1',e:47.35,no:26.98,side:1,n:10,m:620},{r:'AN1',e:50.3,no:30.15,side:-1,n:10,m:560},{r:'AN3',e:36.42,no:25.7,side:-1,n:8,m:480}];
alLater(function*(){for(const[j,h]of ALRUN.entries()){const all=h.r==='AN1'?ALJ.K1all:ALJ[h.r];h.R=all;h.s0=alNear(all,h.e*1000,-h.no*1000);h.s=h.s0;h.v=0;h.lat=46;h.st='graze';h.k='alhorse';h.id=60+j;h.r_=h.r;
    h.A=Array.from({length:h.n},(_,i)=>{const q=alH(i,h.id);return{h,i,k:'alhorse',q,ph:q*6.283,c:twCoat('alhorse',alH(i,h.id+3)),s:i%6===5?.7:.94+.12*q,u:(alH(i,h.id+5)-.5)*2,w:(alH(i,h.id+7)-.5)*2,ox:0,oz:0,nod:0,turn:0,amp:0,wp:q*6,lid:0,run:true};});h.ready=true;yield;}});
/* where along the road (s) and how far out (lat) the middle of the herd is, from whoever's near */
function alRunTick(h,dt,R){const p=roadAlong(h.R,h.s);h.px=p.x;h.pz=p.z;let b=null,bd=1e9;for(const q of R){const d=Math.hypot(q[0]-p.x,q[1]-p.z);if(d<bd){bd=d;b=q;}}h.d=bd;if(bd>1700||dt<=0){if(bd>1700){h.s=h.s0;h.v=0;h.lat=46;h.st='graze';h.cool=0;}return;}
  h.cool=Math.max(0,(h.cool||0)-dt);let want=0,lat=46;
  if(b){let s=h.s,sd=1e12;for(let i=-60;i<=60;i++){const u=clamp(h.s+i*5,0,h.R.len),q=roadAlong(h.R,u),e=(q.x-b[0])**2+(q.z-b[1])**2;if(e<sd){sd=e;s=u;}}{const q=roadAlong(h.R,s);s=clamp(s+(b[0]-q.x)*q.tx+(b[1]-q.z)*q.tz,0,h.R.len);}const on=sd<30*30;if(h.bs!==undefined&&h.bw===b.length)h.bv=lerp(h.bv||0,clamp((s-h.bs)/dt,-60,60),Math.min(1,dt*4));h.bs=s;h.bw=b.length;
    if(h.st==='graze'&&on&&b[2]&&Math.abs(h.bv||0)>7&&Math.abs(s-h.s)<75&&!h.cool&&W.hour>5.5&&W.hour<20.5){h.st='run';h.dir=Math.sign(h.bv);h.t=0;}
    if(h.st==='run'){h.t+=dt;const gap=(s+h.dir*9-h.s)*h.dir;want=h.dir*clamp(b[3]+gap*.35,5,19.5);lat=21;const o=(h.s-h.s0)*h.dir;if(o>h.m||h.s<30||h.s>h.R.len-30||h.t>46||!on||Math.abs(s-h.s)>150||b[3]<4&&h.t>3){h.st='off';h.t=0;h.cool=50;}}}
  if(h.st==='off'){h.t+=dt;want=h.v*.985;lat=74;if(h.t>5)want=0;if(h.t>14)h.st='home';}
  if(h.st==='home'){lat=60;const g=h.s0-h.s;want=clamp(g*.2,-3.2,3.2);if(Math.abs(g)<4){h.st='graze';want=0;}}
  h.v+=clamp(want-h.v,-6*dt,5.5*dt);h.s=clamp(h.s+h.v*dt,5,h.R.len-5);{/* no faster to the side than they could walk it */const k=clamp(Math.abs(h.v)*.5,1.6,5)*dt;h.lat+=clamp(lat-h.lat,-k,k);}}
function alRunSpot(a,t,o){const h=a.h,fast=smooth(3,10,Math.abs(h.v)),dir=h.v<0?-1:1,sp=lerp(17,12,fast),s=clamp(h.s+a.u*sp+(fast?1.6*Math.sin(t*.6+a.ph*3)*fast:0),2,h.R.len-2),p=roadAlong(h.R,s),l=h.lat+a.w*lerp(15,6,fast)+(1-fast)*3*Math.sin(t*.03+a.ph*4)+fast*.9*Math.sin(t*.43+a.ph);o.x=p.x+p.tz*l*h.side;o.z=p.z-p.tx*l*h.side;o.v=Math.abs(h.v);o.yaw=o.v>.4?Math.atan2(-p.tx*dir,-p.tz*dir):9;return o;}

/* ================= one of them, this frame ================= */
const alY=(x,z)=>{const g=groundH(x,z);if(alEdge(x,z)<34)return g;alRaw(x,z);if(ALF.e<14)return g;return Math.max(meshH(x,z)??-1e9,g-.5);};
/* the running ones go round whatever's standing about in front of them, somebody or a parked bike: how far aside, from how near it is ahead. Their yaw and
   their legs then come from where they're really going, so nobody moves sideways with their nose pointing up the road */
const ALOBS=[];
function alObs(R){ALOBS.length=0;for(const q of R)ALOBS.push([q[0],q[1],q[2]?q[3]:0]);if(P.foot)ALOBS.push([P.pos.x,P.pos.z,0]);for(const m of COOP.mates.values())if(m.s.foot&&m.x!==undefined)ALOBS.push([m.x,m.z,0]);}
function alGoRound(a,x,z,O,dt){let tx=0,tz=0,best=0;if(O.v>1.5){const fx=-Math.sin(O.yaw),fz=-Math.cos(O.yaw);for(const q of ALOBS){if(q[2]>4)continue;const dx=q[0]-x,dz=q[1]-z,f=dx*fx+dz*fz,g=-dx*fz+dz*fx,r=3.6;if(f<-7||f>38||Math.abs(g)>r)continue;
      /* whichever side it's nearer to already, and the same one all the way past */const sd=a.sd||(a.sd=g>0?-1:1),w=(g+sd*r)*smooth(38,16,f)*smooth(-7,-2,f);if(Math.abs(w)>best){best=Math.abs(w);tx=-fz*w;tz=fx*w;}}}
  if(!best)a.sd=0;const ex=tx-(a.dx||0),ez=tz-(a.dz||0),l=Math.hypot(ex,ez),k=l?Math.min(1,dt*3,(O.v>3?6:1.8)*dt/l):0;a.dx=(a.dx||0)+ex*k;a.dz=(a.dz||0)+ez*k;}
const ALRACE=[];      /* riders who go where something else says: {A (each with its own spot(a,t,O)), at, far, tick(dt)}. js/algather.js */
const ALHELD={a:null};      /* being stroked: it stops where it is */
function alBeast(a,dt,t,T,cx,cz,zoom,R){const h=a.h,B=ALBK[a.k],K=TWK[a.k],O=a.spot?a.spot(a,t,ALN):a.run?alRunSpot(a,t,ALN):alAnimalAt(a,t);let x=O.x,z=O.z,v=O.v,yaw=O.yaw,rush=0;if(a.run){alGoRound(a,x,z,O,dt);x+=a.dx;z+=a.dz;}
  const far=Math.hypot(x-cx,z-cz);a.far=far;a.seen=false;if(far*zoom>K.at[2]){a.y=undefined;return;}
  const mine=ALHELD.a===a;let look=null,ld=99;for(const q of R){const d=Math.hypot(q[0]-x-a.ox,q[1]-z-a.oz);if(d<ld){ld=d;look=q;}}
  if(mine){/* stay put */if(a.hx===undefined){a.hx=x+a.ox;a.hz=z+a.oz;}a.ox=a.hx-x;a.oz=a.hz-z;v=0;yaw=9;}
  else{a.hx=undefined;const e=look&&look[2]?clamp((look[3]-2)/12,0,1)*B.shy*17:0,n=K.r+1.0;if(ld<Math.max(e,a.run&&v>3?0:n)&&look){const dx=x+a.ox-look[0],dz=z+a.oz-look[1],l=Math.hypot(dx,dz)||.1,to=Math.atan2(-dx,-dz),/* it turns first, and then it goes */w=(ld<n?2.2:B.run*(1-ld/e*.6))*(a.yaw===undefined?1:clamp(Math.cos(angTo(a.yaw,to)),.08,1));a.ox+=dx/l*w*dt;a.oz+=dz/l*w*dt;rush=Math.max(w,.3);yaw=to;a.calm=3;}else if((a.calm=(a.calm||0)-dt)<0){const l=Math.hypot(a.ox,a.oz);if(l>.05){const q=Math.min(l,dt*1.1);a.ox-=a.ox/l*q;a.oz-=a.oz/l*q;if(v<.3){v=1.1;yaw=Math.atan2(a.ox,a.oz);}else if(yaw!==9&&q<l){const vx=-Math.sin(yaw)*v-a.ox/l*1.1,vz=-Math.cos(yaw)*v-a.oz/l*1.1;v=Math.hypot(vx,vz);yaw=Math.atan2(-vx,-vz);}}}}
  x+=a.ox;z+=a.oz;if(a.run&&!mine&&dt>0){const vx=(x-a.x)/dt,vz=(z-a.z)/dt;if(Math.abs(vx)+Math.abs(vz)<45){const k=Math.min(1,dt*7);a.vx+=(vx-a.vx)*k;a.vz+=(vz-a.vz)*k;v=Math.hypot(a.vx,a.vz);rush=0;yaw=v>.35?Math.atan2(-a.vx,-a.vz):9;}else a.vx=a.vz=0;}
  a.x=x;a.z=z;const step=a.px===undefined?9:Math.hypot(x-a.px,z-a.pz);if(a.y===undefined||step>1.2){const y=h.wade?Math.max(groundH(x,z),ALTARN.y-.45):alY(x,z);a.sl=step<5&&step>.3&&a.ty!==undefined?clamp((y-a.ty)/step,-.5,.5):a.sl||0;a.ty=y;a.px=x;a.pz=z;if(a.y===undefined||step>6)a.y=y;}a.y+=(a.ty-a.y)*Math.min(1,dt*(2+Math.max(v,rush)*1.2));
  if(a.yaw===undefined)a.yaw=yaw===9?a.ph:yaw;else if(yaw!==9)a.yaw+=angTo(a.yaw,yaw)*Math.min(1,dt*(rush>2||v>4?5:2.2));
  const sp=Math.max(v,rush),gal=a.k==='alhorse'&&sp>4.5,Kq=gal&&alRunLegs()?TWK.alrun:K,amp=sp>.08?Kq.amp*(gal?clamp(.55+sp/36,.6,1):clamp(.5+.35*sp,.5,1.25)):0;a.amp+=(amp-a.amp)*Math.min(1,dt*6);a.wp=(a.wp+dt*sp/(Kq.D*(a.s||1)*(gal?clamp(sp/13,.7,1.35):sp>2?1.35:1))*6.2832)%6.2832;
  /* heads: down to eat, or up to see what you are */
  let nod=0,turn=.3*Math.sin(T*.21+a.ph*2)*Math.sin(T*.13+a.ph),w=look?angTo(a.yaw,Math.atan2(-(look[0]-x),-(look[1]-z))):0,lid=0;const up=ld<34&&Math.sin(T*.16+a.ph*4)>(ld<13?-.5:.4);
  if(sp<.7&&!a.man)nod=B.nod*smooth(-.7,-.4,Math.sin(T*.17+a.ph*5))+.05*Math.sin(T*2.2+a.ph);else if(gal)nod=.16+.10*Math.sin(a.wp+1);if(up&&sp<.7&&Math.abs(w)<2.3){nod*=.1;turn=clamp(w,-1.05,1.05);}if(mine){nod=.12;turn=clamp(w,-.8,.8);lid=.7;}
  let Y=0,pitch=Math.atan(a.sl||0)*(a.yaw!==undefined&&sp>.3?.8:0);if(gal){Y=.07*Math.abs(Math.sin(a.wp));pitch+=.05*Math.sin(a.wp);}
  /* cranes dance, a pair at a time, for reasons of their own */
  if(a.k==='alcrane'){const m=Math.floor(t/19),q=(t%19)/19;if((m+(a.i>>1))%5===0&&q>.1&&q<.8&&sp<.4){const b=Math.sin(T*5.2+a.i%2*1.6);Y=.42*Math.max(0,b);nod=-.25+.9*Math.max(0,-b);turn=.5*Math.sin(T*2.1);a.amp=.5*Math.max(0,b);a.wp=T*5%6.28;}}
  if((a.bl=(a.bl??a.q*5)-dt)<0)a.bl=2.5+((a.wp*7.7+T*3.1)%4);if(a.bl<.13)lid=1;const e=Math.min(1,dt*2.6+(dt?0:1));a.nod+=(nod-a.nod)*e;a.turn+=(turn-a.turn)*e;a.lid+=(lid-a.lid)*Math.min(1,dt*30+(dt?0:1));a.pitch=(a.pitch||0)+(pitch-(a.pitch||0))*Math.min(1,dt*6+(dt?0:1));a.tup=lerp(a.tup||0,gal?1.0:a.k==='algoat'?.6:0,e);
  const y0=a.y;a.y=y0+Y;a.seen=twPut(gal&&TWK.alrun.im?'alrun':a.k,a,far*zoom);a.y=y0;
  if(a.man&&far<420){const m=ALST.men,s=a.s*K.size;putPerson(m,m.count++,a.look,x+Math.sin(a.yaw)*-.02,y0+1.30*s-.475+Math.sin(a.wp*2)*.015*(sp>.1?1:0),z+Math.cos(a.yaw)*-.02,a.yaw,0,10.3);}
  return ld;}

/* ---- marmots: up on their back legs, and gone. Everybody goes at once when you get loud ---- */
const ALMAR=[[36.33,28.55,6],[45.42,28.62,5],[54.0,30.84,5],[43.58,30.80,4]].map(([e,n,c],j)=>({x:e*1000,z:-n*1000,A:Array.from({length:c},(_,i)=>{const a=i*2.4+j,r=5+4*Math.sqrt(i)*1.3;return{x:e*1000+Math.cos(a)*r,z:-n*1000+Math.sin(a)*r,ph:alH(i,j+80)*6.28,q:alH(i,j+90),up:0,c:null,s:.9+.2*alH(i,j+70),yaw:a};})}));
function alMarmots(dt,T,cx,cz,zoom,R,live){for(const C of ALMAR){if(Math.hypot(C.x-cx,C.z-cz)>190||W.hour<6||W.hour>19.5)continue;let quiet=9,near=null;for(const q of R){const d=Math.hypot(q[0]-C.x,q[1]-C.z);if(d<(q[2]&&q[3]>3?46:9))quiet=0;}C.q=quiet?Math.min(9,(C.q??9)+dt):0;for(const a of C.A){if(a.y===undefined){a.y=groundH(a.x,a.z)-.02;a.c=twCoat('almarmot',a.q);if(alEdge(a.x,a.z)<1.5)a.no=1;}if(a.no)continue;const want=C.q>2+a.q*3&&Math.sin(T*.11+a.ph*3)>-.55?1:0;a.up+=clamp(want-a.up,-dt*4.5,dt*1.4);if(a.up<.02)continue;const y=a.y;a.y=y-.50*(1-a.up);a.turn=.9*Math.sin(T*.35+a.ph)*smooth(.2,.6,Math.sin(T*.9+a.ph*2));a.nod=.1*Math.sin(T*.7+a.ph);const d=Math.hypot(a.x-cx,a.z-cz);a.lid=Math.sin(T*.8+a.ph*9)>.985?1:0;if(twPut('almarmot',a,d*zoom))near=a;a.y=y;}
    if(live&&near)sighting('almarmot',near.x,near.y+.3,near.z,dt);if(live&&!quiet&&C.was&&SFX['marmot-whistle'])sfxAt('marmot-whistle',.5,C.x,C.A[0].y+.4,C.z,3);C.was=quiet;}}

/* ---- eagles: over the ridge, over the red rock, over nothing at all ---- */
const alEagM=inst(eagleG,birdMat('aleagle',2.0,.20,.93,.13),8),ALEAG=[[36.4,28.6,90,75],[45.3,28.4,120,80],[54.0,30.7,110,60],[48.0,29.6,140,95],[40.6,26.5,120,85],[52.2,34.2,130,90]];
function alEagles(T,h,cx,cz,live,dt){alEagM.count=0;if(h>5.8&&h<19.6&&W.rain<.7)ALEAG.forEach(([e,n,r,y],i)=>{const x=e*1000,z=-n*1000;if(Math.hypot(x-cx,z-cz)>2600)return;const g=ALEAG[i][4]??(ALEAG[i][4]=groundH(x,z)),a=T*(.085+.01*i)+i*2,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,Y=g+y+9*Math.sin(T*.07+i);pose1(alEagM,X,Y,Z,Math.atan2(Math.sin(a),-Math.cos(a)),0,-.28,1.35);if(live)sighting('aleagle',X,Y,Z,dt);});alEagM.visible=alEagM.count>0;if(alEagM.count)alEagM.instanceMatrix.needsUpdate=true;}

/* ================= every frame ================= */
function alWild(dt,live){const E=camera.matrixWorld.elements,cx=E[12],cz=E[14],x=bodyX(),z=bodyZ(),S=ALST,on=landDist(LANDS.altanuur,x,z)<400;if(!on){if(S.any){S.any=0;twClear();twSend();alEagM.visible=false;if(S.men)S.men.visible=false;}return;}
  S.any=1;const p0=performance.now(),t=alT(),T=FX.time.value,zoom=Math.tan(camera.fov*Math.PI/360)/.7265,R=_awRiders();twClear();twCarve(LWT.on||!started?25:2.2);
  if(S.on){S.men.count=0;if((S.t-=dt)<0||dt===0){S.t=.5;S.near.length=0;for(const h of S.L){alSpotAt(h.A[0],t,ALN);if(Math.hypot(ALN.x-cx,ALN.z-cz)<TWK[h.k].at[2]+120)S.near.push(h);}}
    let hit=null,hd=6;const go=h=>{let b=null,bd=1e9;for(const a of h.A){alBeast(a,dt,t,T,cx,cz,zoom,R);if(!a.seen)continue;if(a.far<bd){bd=a.far;b=a;}const d=Math.hypot(a.x-x,a.z-z);if(d<hd){hd=d;hit=a;}}if(h.rider)alBeast(h.rider,dt,t,T,cx,cz,zoom,R);
      if(live&&b){sighting(b.k,b.x,b.y+ALBK[b.k].h*.6,b.z,dt);if((h.call=(h.call??5+h.id%7)-dt)<0){h.call=9+Math.random()*18;if(bd<90&&!P.inside){const a=h.A[Math.floor(Math.random()*h.A.length)],q={alhorse:[SFX['horse-nicker']?'horse-nicker':'horse-snort',.7],algoat:['goat-bleat',.6],alsheep:[Math.random()<.5?'goat-bleat':'cow-bell',.5],alcamel:[SFX['camel-groan']?'camel-groan':'cow-bell',.7],alcrane:['crane-call',.8]}[a.k];if(a.x!==undefined&&q&&SFX[q[0]])sfxAt(q[0],q[1],a.x,a.y+1,a.z,4);}}}};
    for(const h of S.near)go(h);for(const Q of ALRACE){if(Math.hypot(Q.at.x-cx,Q.at.z-cz)>Q.far)continue;Q.tick(dt);for(const a of Q.A)alBeast(a,dt,t,T,cx,cz,zoom,_none);}for(const h of ALRUN){if(!h.ready)continue;alRunTick(h,dt,R);if(h.d<1700){alObs(R);go(h);}
      if(live&&h.st==='run'&&h.d<120){if(SFX['herd-gallop']){if((S.hf=(S.hf||0)-dt)<0){S.hf=4.2;sfxAt('herd-gallop',1.1,h.px,(h.A[0].y||P.pos.y)+.5,h.pz,14);}}else if((S.hf=(S.hf||0)-dt)<0){S.hf=.13+Math.random()*.06;const a=h.A[Math.floor(Math.random()*h.n)];if(a.x!==undefined&&a.far<90)sfxAt(SFX['hoof-grass']?'hoof-grass':'step-grass',.8,a.x,a.y,a.z,6);}if(!S.told&&h.t>2.5){S.told=1;if(!told('alrun'))toast('They\'ve decided to come too','Hold it steady and they\'ll stay with you a while');}}}
    if(S.men){S.men.visible=S.men.count>0;if(S.men.count){S.men.instanceMatrix.needsUpdate=true;S.men.geometry.attributes.iMisc.needsUpdate=true;}}
    /* you can't ride through one */
    if(hit&&live&&!P.inside){const K=TWK[hit.k],r=K.r*hit.s+(P.foot?.3:.7),O=P.foot?FT:P.pos,L=Math.max(0,ALBK[hit.k].len*.5-K.r*.5),fx=-Math.sin(hit.yaw),fz=-Math.cos(hit.yaw),u=clamp((O.x-hit.x)*fx+(O.z-hit.z)*fz,-L,L),dx=O.x-hit.x-fx*u,dz=O.z-hit.z-fz*u,d=Math.hypot(dx,dz)||.01;if(d<r&&Math.abs(hit.y-bodyY())<2.5){O.x+=dx/d*(r-d);O.z+=dz/d*(r-d);if(!P.foot)P.v*=Math.max(0,1-dt*6);}}
    alMarmots(dt,T,cx,cz,zoom,R,live);alEagles(T,W.hour,cx,cz,live,dt);}
  twSend();S.ms=lerp(S.ms,performance.now()-p0,.05);}
ALTICKS.push(alWild);

/* ---- making friends ---- */
const alPet=(kinds,o)=>{const near=()=>{if(!P.foot||P.inside||!ALST.on)return null;let b=null,bd=3.0;for(const h of ALST.near)for(const a of h.A)if(kinds.includes(a.k)&&a.seen&&!(o.only&&!o.only(a))){const d=Math.hypot(a.x-FT.x,a.z-FT.z);if(d<bd){bd=d;b=a;}}return b;};
  return petAdd({r:2.3,len:5,...o,at(){const a=PACT.o===this?PACT.h:near();return a&&a.y!==undefined?[a.x,a.y+ALBK[a.k].h*.72*a.s,a.z]:null;},pick:()=>near(),side:(a,x,z)=>a&&angTo(a.yaw,Math.atan2(-(x-a.x),-(z-a.z)))<0?1:-1,react(a){if(a)ALHELD.a=a;},done(){ALHELD.a=null;}});};
alPet(['alcamel'],{name:'Reason',book:'Reason, a camel',verb:'Stroke Reason',r:2.8,gap:.75,only:a=>a.h.named&&!a.i,lines:['You can\'t make her see it. You can scratch it, though','She looks down at you from both ends of a very long nose','Smells of hay, dust and having been right all along','She chews. She considers. She chews']});
alPet(['alcamel'],{name:'the camel',book:'A two-humped camel',r:2.8,gap:.75,only:a=>!(a.h.named&&!a.i),lines:['Two humps, one opinion','Like stroking a doormat that\'s warm','It hums. You didn\'t know they hummed. Nor did it, by the look of it','Eyelashes like brooms. It uses them on you']});
alPet(['alhorse'],{name:'the horse',book:'A horse nobody owns',r:2.2,gap:.6,pat(){const a=PACT.h;if(a)sfxAt('horse-snort',.6,a.x,a.y+1.2,a.z,2);},lines:['It lets you. That\'s all. That\'s quite a lot','Its mane is half burrs and half weather','Warm breath down your collar, and then a long think','Nobody\'s ever told it what to do. You can tell']});
alPet(['algoat'],{name:'the goat',book:'A goat with a view',r:1.8,gap:.45,pat(){const a=PACT.h;if(a&&SFX['goat-bleat'])sfxAt('goat-bleat',.6,a.x,a.y+.8,a.z,3);},lines:['It eats a corner of your map. You weren\'t using that corner','One eye on you, one eye on Dalmalio','It leans. You lean back. An agreement is reached']});
alPet(['alsheep'],{name:'the sheep',book:'A fat-tailed sheep',r:1.8,gap:.5,lines:['Your hand goes in up to the wrist and keeps going','It\'s not thinking about anything. It\'s lovely','There\'s a sheep in there somewhere']});

/* ================= on the road ================= */
/* THV (js/ttcars.js) has the drawing tools. A lorry with a nose, older than its driver, and a van the shape of a loaf */
Object.assign(THV,{
allorry:{len:6.6,wid:2.16,r:.48,tw:.28,ax:[-2.35,1.70],hub:'cot',twin:1,paint:[0x3f5f7a,0x5f7048,0x8a5a34,0x7a8088],far:[[-.62,.62,.62,1.42,-3.2,-1.7],[-.98,.98,.72,1.45,-1.72,-.62],[-.92,.92,1.45,2.18,-1.66,-.66,0x20262c],[-.90,.90,2.18,2.30,-1.6,-.62],[-1.06,1.06,1.05,1.75,-.45,3.25,0x8a6a48],[-1.02,1.02,1.75,2.75,-.4,3.2,0x8f8a6c]],b(b,H,T,pl,vr){
  b.ink('blk');for(const s of[-1,1])b.cube(s*.42,.78,.10,.11,.18,6.2);b.cube(0,.64,1.70,.32,.28,.32);b.ink('sil').rod([.78,.66,-.35],[.78,.66,.55],.21,.21,14);
  /* a bonnet with shoulders, big round wings, a cab that's mostly corners */
  b.ink('body');flShape(b,[[-3.22,.36,1.02,.34,.32,6],[-3.16,.50,1.02,.40,.40,7],[-2.4,.56,1.03,.42,.44,8],[-1.62,.66,1.04,.44,.50,8]],1,28);flShape(b,[[-1.74,.92,1.06,.42,.42,7],[-1.68,.99,1.06,.44,.44,8],[-.66,1.0,1.06,.44,.44,8],[-.60,.95,1.06,.42,.42,8]],1,28);thCabin(b,'body',[1.48,2.26,.96,.86,-1.68,-1.52,-.62,-.68]);
  thFace(b,-1,1.55,2.12,.84,.78,-1.655,-1.545);thFace(b,1,1.60,2.05,.60,.56,-.630,-.668);thSideWin(b,.945,.880,1.56,2.10,[[-1.52,-.80,-.80,-1.40]]);
  b.ink('body');for(const s of[-1,1]){b.loft([.0,.33,.66,1].map(t=>Array.from({length:12},(_,i)=>{const a=lerp(-.25,Math.PI+.25,i/11),R=.66;return[s*lerp(.50,1.03,t),.48+Math.sin(a)*R*(1-.10*t*t),-2.35-Math.cos(a)*R];})),{open:true});b.cube(s*.86,.56,-1.35,.34,.05,.86);}
  b.ink('blk').cube(0,1.02,-3.235,.62,.56,.02);b.ink('chr');for(let k=0;k<7;k++)b.cube(-.27+k*.09,1.02,-3.252,.022,.54,.014);for(let k=0;k<4;k++)for(const s of[-1,1])b.cube(s*.585,1.08,-2.66+k*.22,.012,.24,.05);thHead(b,H,.74,1.20,-2.93,.12);b.ink('body');for(const s of[-1,1])b.turn([s*.74,1.20,-2.62],[0,0,-1],[[0,.02],[.1,.10],[.30,.135]],14);thBar(b,-3.36,1.0,.62,'blk');
  b.ink('blk');for(const s of[-1,1]){b.pipe([[s*.96,1.62,-1.62],[s*1.18,1.70,-1.74],[s*1.18,2.0,-1.74]],.014,6,8);b.cube(s*1.20,1.84,-1.75,.17,.30,.04);}b.ink('chr');for(const s of[-1,1])b.rod([s*1.012,1.38,-.92],[s*1.012,1.38,-.78],.013);
  /* a bed of boards. vr 0: canvas over hoops; 1: hay; 2: a round tent, folded, and all that goes in one */
  b.ink('wood').cube(0,.98,1.40,2.12,.08,3.72);for(const s of[-1,1]){for(let j=0;j<4;j++)b.ink(j%2?'wood':'bam').cube(s*1.055,1.12+j*.185,1.40,.032,.165,3.70);b.ink('blk');for(let k=0;k<4;k++)b.cube(s*1.082,1.40,-.40+k*1.20,.030,.80,.08);}for(const z of[-.45,3.25])for(let j=0;j<4;j++)b.ink(j%2?'wood':'bam').cube(0,1.12+j*.185,z,2.10,.165,.032);
  if(vr===0){b.ink('raf2');b.loft(Array.from({length:12},(_,j)=>{const z=-.44+j/11*3.68,k=j%3===0?1:.985;return Array.from({length:14},(_,i)=>{const a=i/13*Math.PI;return[Math.cos(a)*1.08*k,1.72+Math.pow(Math.sin(a),.62)*1.04*k,z];});}),{open:true});for(const z of[-.45,3.25])b.loft([[[-1.08,1.72,z],[1.08,1.72,z]],[[-1.02,2.30,z],[1.02,2.30,z]],[[-.62,2.70,z],[.62,2.70,z]]],{open:true});b.ink('lea');for(const s of[-1,1])for(let k=0;k<6;k++)b.rod([s*1.09,1.78,-.3+k*.68],[s*1.10,1.50,-.3+k*.68],.010);}
  else if(vr===1){const r=mulberry(91);for(let i=0;i<30;i++){const x=(i%3-1)*.66,y=1.24+Math.floor(i/15)*.42+(i%15>8?.05:0),z=.0+Math.floor(i%15/3)*.72;b.ink(i%2?'raf':'bam').cube(x+(r()-.5)*.05,y+.2*Math.floor(i/15),z,.62,.44,.68,0,(r()-.5)*.08);}for(let i=0;i<9;i++)b.ink('raf').cube((i%3-1)*.5,2.14,.35+Math.floor(i/3)*1.0,.62,.40,.80,0,(r()-.5)*.2);thRider(b,.1,2.34,2.2,'ind',1,3.0);}
  else{for(let k=0;k<5;k++)thRoll(b,0,1.02+(k>2?.36:0),.10+(k%3)*.62+(k>2?.3:0),1.9,.20,k%2?'cot':'raf2');for(let k=0;k<10;k++)b.ink('wood').rod([-.9+k*.2,1.80,-.2],[-.85+k*.19,1.86+.02*(k%3),3.1],.028);b.ink('och').turn([.2,2.02,1.0],[0,1,0],[[0,.46],[.10,.50],[.14,.44],[.12,0]],20);b.ink('rd2').cube(.45,1.36,2.70,.9,.60,.60);b.ink('och').cube(.45,1.36,2.39,.60,.34,.02);thStoolUp(b,-.55,1.05,2.75);b.ink('sil').rod([-.75,1.95,.4],[-.75,1.95,2.2],.08,.08,12);}
  thTailL(b,T,.90,.90,3.24,.16,.18);b.ink('blk').cube(0,.66,3.22,1.9,.12,.08);pl(-3.42,.66);pl(3.27,.72,1);}},
alvan:{len:4.40,wid:1.90,r:.36,tw:.21,ax:[-1.30,1.20],hub:'cot',paint:[0x8a9a8c,0xc8b48a,0x6a8aa0,0xa86a4a],far:[[-.93,.93,.40,1.28,-2.16,2.16],[-.88,.88,1.28,1.80,-2.04,2.08,0x20262c],[-.86,.86,1.80,2.14,-1.96,2.04,0xe6dcc4]],b(b,H,T,pl,vr){
  b.ink('body');flShape(b,[[-2.20,.74,.80,.34,.38,5],[-2.14,.90,.80,.42,.44,6],[-1.9,.945,.80,.43,.48,8],[2.0,.945,.80,.43,.48,8],[2.14,.92,.80,.42,.46,7],[2.20,.80,.80,.36,.40,5]],1,30);thCabin(b,vr===1?'body':'cot',[1.26,2.10,.930,.810,-2.10,-1.88,2.12,1.98]);
  /* a face: two panes, two lamps and a look of mild surprise */
  for(const s of[-1,1])thWin(b,[[s*.04,1.36,-2.092],[s*.74,1.36,-2.080],[s*.68,1.88,-1.950],[s*.04,1.88,-1.962]].slice().sort((a,c)=>s>0?0:0));thFace(b,1,1.42,1.84,.58,.54,2.108,2.028);thSideWin(b,.915,.845,1.40,1.86,[[-1.86,-1.12,-1.12,-1.72],[-1.0,-.30,-.30,-1.0],[-.18,.62,.62,-.18],[.74,1.60,1.54,.74]]);for(const z of[-1.30,1.20])thArch(b,.945,z,.36,.38);
  thHead(b,H,.62,.98,-2.17,.115);b.ink('blk').cube(0,.80,-2.205,.62,.10,.02);b.ink('chr');for(let k=0;k<3;k++)b.cube(0,.772+k*.030,-2.22,.60,.009,.012);thBar(b,-2.32,.90,.50,'cot');thBar(b,2.32,.90,.50,'cot');thTailL(b,T,.80,.98,2.17,.10,.22);thStripe(b,.950,-1.95,2.05,1.20,1.25,'cot');b.ink('blk');for(const s of[-1,1]){b.rod([s*.90,1.50,-1.98],[s*1.06,1.58,-2.02],.012);b.cube(s*1.09,1.60,-2.03,.12,.20,.03);b.rod([s*.952,.46,-.24],[s*.952,1.92,-.24],.004,.004,4);}
  b.ink('sil');for(const s of[-1,1])b.rod([s*.72,2.20,-1.3],[s*.72,2.20,1.7],.014);for(let k=0;k<6;k++)b.rod([-.72,2.20,-1.3+k*.6],[.72,2.20,-1.3+k*.6],.011);if(vr===0){thRoll(b,0,2.21,-.6,1.2,.15,'cot');thRoll(b,0,2.21,-.28,1.2,.15,'ind');thSack(b,-.3,2.21,.45,1.1,'raf',.2);thSack(b,.32,2.21,.5,1.1,'raf2',-.1);}else if(vr===2){b.ink('rub').turn([0,2.21,.9],[0,1,0],[[0,.20],[.02,.33],[.14,.35],[.20,.22]],20);thRoll(b,0,2.21,-.2,1.25,.14,'rd2');}
  pl(-2.39,.52);pl(2.39,.58,1);}}});
const AL_NV=2+LANDX.indexOf(LANDS.altanuur),alKindOf=v=>v.truck||v.rural||v.n%5<2?'allorry':'alvan';
function alBody(v){const k=alKindOf(v),D=THV[k],col=D.paint[(v.n*5+2)%D.paint.length],c=thCar(k,col,(v.n+1)%3,v.n),far=thFar(k,col),pool=new THREE.Mesh(hpG,hpMat);pool.position.z=-D.len/2;pool.renderOrder=2;for(const g of[c.g,far])g.traverse(o=>{if(o.isMesh)o.castShadow=GFX.q>=2;});return{g:c.g,far,axles:c.axles,pool,halfLen:D.len/2,halfWid:D.wid/2,pl:c.geo.pl};}
function alSwap(v,on){const m=v.mesh;if(on){if(v.ttOn)thSwap(v,false);const pt=PLATES.find(p=>p.o===m),O=v.alWas={kids:m.children.slice(),halfLen:v.halfLen,halfWid:v.halfWid,axles:v.axles,pool:v.pool,trailer:v.trailer,plate:pt,pl:pt&&pt.pl},D=v.al||(v.al=alBody(v));while(m.children.length)m.remove(m.children[0]);m.add(D.g,D.far,D.pool);v.halfLen=D.halfLen;v.halfWid=D.halfWid;v.axles=D.axles;v.pool=D.pool;v.trailer=null;if(O.trailer)O.trailer.visible=false;if(pt)pt.pl=D.pl;}
  else{const O=v.alWas;while(m.children.length)m.remove(m.children[0]);m.add(...O.kids);v.halfLen=O.halfLen;v.halfWid=O.halfWid;v.axles=O.axles;v.pool=O.pool;v.trailer=O.trailer;if(O.trailer){O.trailer.visible=true;v.trYaw=null;}if(O.plate)O.plate.pl=O.pl;}v.alOn=on;}
let _alvReady=false;
{const d=despawn;despawn=v=>{if(v.alOn)alSwap(v,false);d(v);};const f=updateTraffic;updateTraffic=(dt,live)=>{f(dt,live);if(!_alvReady)return;const c=camera.matrixWorld.elements;let made=0;for(const v of traffic){if(!v.on||v.dmOn)continue;const w=(+v.nv||0)===AL_NV;if(w!==!!v.alOn){if(w&&!v.al&&made&&started){v.mesh.visible=false;continue;}if(w&&!v.al)made++;alSwap(v,w);v.mesh.visible=true;}if(v.alOn){const near=Math.hypot(v.mesh.position.x-c[12],v.mesh.position.z-c[14])<100/(1-.6*zoomF);v.al.g.visible=near;v.al.far.visible=!near;}}};}
/* every shape ahead of time, one a slice; then a few that have been parked in the towns since whenever it was */
alLater(function*(){for(const k of['allorry','alvan'])for(let i=0;i<3;i++){thvGeo(k,i);yield;}_alvReady=true;
  const S=[];for(const C of COURTS)if(C.s&&landOf(C.cx,C.cz)==='altanuur'&&C.kind!=='fuel'){const s=C.s,u=C.sd*18.45;S.push({x:s.x+s.oz*u+s.ox,z:s.z-s.ox*u+s.oz,y:C.s.y+.07,yaw:Math.atan2(s.ox,s.oz),k:C.kind==='depot'||S.length%3===1?'allorry':'alvan'});}
  for(const[i,q]of S.entries()){yield;const D=THV[q.k],fx=-Math.sin(q.yaw),fz=-Math.cos(q.yaw);if(![-1,0,1].every(t=>{const X=q.x+fx*t*D.len*.36,Z=q.z+fz*t*D.len*.36,c=collideWorld(X,Z,D.wid*.5,q.y),r=roadAt(X,Z);return Math.hypot(c.x-X,c.z-Z)<.01&&!(r&&r.on);}))continue;
    const c=thCar(q.k,D.paint[(i*2+1)%D.paint.length],i%3,i+1),G=new THREE.Group();c.g.traverse(o=>{if(o.isMesh&&o.material===headM)o.material=thvPaint(0xffffff);if(o.isMesh)o.castShadow=GFX.q>=2;});G.add(c.g);G.position.set(q.x,Math.max(q.y,groundH(q.x,q.z)),q.z);G.rotation.y=q.yaw;alStat(G,q.x,q.z,420);addRect(q.x,q.z,D.wid/2,D.len/2,q.yaw);PLATES.push({o:G,pl:c.geo.pl,v:{nv:AL_NV,on:true}});}});
