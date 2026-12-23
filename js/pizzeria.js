/* ================= the pizzerias: Vesuvia's in Aldbury and Otti's Oven in Varnholt =================
   Two places, one kitchen. PZK[] has everything that's different about each: the cook, the menu, the walls, the plot.
   Each finds its own plot here, after everything else in the game has one, so nothing else moves for it.
   In this file, in order: the two places, their plots, the food, what you make and how it's judged, the buildings, the work,
   deliveries, customers, and the job itself (addJob, shift.js).

   A pizza is one small object, `it`, that both riders can change. Whoever touched it last sends it (as a string, pzPack) and the
   higher version wins, so nobody's in charge of the kitchen. How well it's cooked isn't sent as it goes: it's worked out from when it
   went in, which way round it is and where the fire is, and both riders do the same sum.
   Room: x right, z towards the door. The counter runs along the middle; you work behind it, facing the customers, with the oven at your back. */
const PZ_IX=6.2,PZ_IZ=5.2,PZ_HX=6.5,PZ_HZ=5.5,PZ_CH=3.4,PZ_TOP=.93,PZ_HEARTH=.88,PZ_OV=[-3.4,-4.15],PZ_FIRE=[-4.02,-4.32];
/* where things can be: A B the two places at the marble, 1 2 3 in the oven, C D the cutting boards, F G H the delivery shelf */
const PZ_BENCH={A:-5.2,B:-3.4,C:-1.95,D:-.98},PZ_SPOT={1:[-3.18,-3.52],2:[-2.78,-3.98],3:[-3.26,-4.12]},PZ_RACK={F:[.55,-4.93],G:[1.05,-4.93],H:[1.55,-4.93]};
const PZ_TABLES=[[-4.35,2.35,-.75],[-1.35,2.75,.75],[4.75,.15,-.8]],PZ_CDEEP=.34;   /* tables for service: x, z, which side the customer sits (x offset) */
const PZ_SIZE={10:.127,12:.152,14:.178};
/* every topping: what it's called, and how it looks is in pzPiece */
const PZ_TOP_N={z:'mozzarella',p:'pepperoni',m:'mushrooms',o:'olives',n:'red onion',g:'peppers',h:'ham',a:'pineapple',b:'basil',c:'chillies',y:'anchovies',Z:'mountain cheese',s:'smoked ham',u:'sausage',t:'potato',r:'rosemary',i:'lingonberries',f:'apple',l:'walnuts',d:'gherkins'};
const PZ_SAUCE={t:['tomato sauce','#b5291a','#7e1a0e'],w:['garlic cream','#efe6cf','#d8c49a'],e:['pesto','#5c8436','#3f5e22'],v:['soured cream','#f3eee2','#dccaa0'],q:['plum jam','#5a1a38','#3c0f24'],M:['mustard cream','#dcb850','#b98d2c']};
const PZK=[
 {id:'pizza',nv:0,name:'Vesuvia\'s',cook:'Vee',place:'Aldbury',cheese:'z',sauces:'twe',tubs:'pmonghabcy',tint:0xd9a45e,
  easy:[['Margherita','t','zb'],['Pepperoni','t','zp'],['Funghi','t','zm']],
  menu:[['Margherita','t','zb'],['Pepperoni','t','zp'],['The Hawaiian Shirt','t','zha'],['The Allotment','t','zmgn'],['The Red Light','t','zpc'],['Harbour Wall','t','zyo'],['Moor Mist','w','zmh'],['Green Lane','e','zmo'],['The Long Weekend','t','zpgo'],['B Road','w','zhn']],
  hello:['"In you come, mind the step. There isn\'t one. Everyone minds it anyway."','"Sit, sit. Or work. I\'m not fussy."','"If you can smell burning, that\'s ambience."','"I was named after a volcano. I\'ve tried to live up to it."'],
  start:'"Apron on! Read the ticket, stretch it, sauce it, feed it to the fire. If it falls on the floor, it was never there."',
  end:['"Not bad. I\'d eat here."','"My feet hurt just watching you."','"You\'ve flour on your nose. Suits you."'],
  text:['Hello! Vee here, from Vesuvia\'s, the pizza place by the shopping centre. Maud says you\'re good with your hands.','I\'m two pairs short in the kitchen. Six minutes, wood fire, real customers, cash at the end. Bring your mate if you\'ve got one, there\'s room for two at the marble.','Or just come in and eat. I won\'t be offended.']},
 {id:'pizza-nv',nv:1,name:'Otti\'s Oven',cook:'Otti',place:'Varnholt',cheese:'Z',sauces:'tvq',tubs:'smtnurdifl',tint:0x8a5c36,
  easy:[['Plain Alm','t','Zr'],['The Abendrot','t','Zs'],['The Forester','v','Zm']],
  menu:[['The Abendrot','t','Zs'],['The Miner','v','Ztn'],['The Forester','v','Zmr'],['The Woodcutter','t','Zud'],['Two Goats','v','Zml'],['The Night Train','t','Zsmn'],['The Bobsleigh','t','Zsu'],['The Customs Officer','v','Ztsr'],['The Avalanche','q','fl'],['Granny\'s Sledge','q','fil']],
  hello:['"Shut the door. The mountain is outside, it can stay there."','"Boots are fine. Skis are not."','"I was a brakewoman in the bobsleigh. I do not rush, and I do not stop."','"The sweet one is a real pizza. I will not discuss it."'],
  start:'"So. Ticket, dough, sauce, fire. My mother did it in the dark, in a blizzard, with one arm. You have two."',
  end:['"Acceptable. From me, this is singing."','"The oven likes you. I am still deciding."','"Good. Now drink something hot."'],
  text:['Good day. Otti, from Otti\'s Oven in Varnholt. The depot gave me your number.','I need hands for the pizza kitchen. Six minutes, wood fire, paid in cash. Two people can work, if they do not argue.','If it goes out for delivery, ride quickly. Up here it is cold before you have said sorry.']}];

/* ---------- plots ----------
   The nearest stretch of level street to the middle of things with room for the building, clear of every wall, lamp, tree and car park */
{const main=new Set(mainRoads()),W2=PZ_HX,D2=PZ_HZ,M=SHELL_REQ.find(s=>s.type==='mall');
 for(const K of PZK){const pl=PLACES.find(p=>p.name===K.place);if(!pl)continue;const C=K.nv?pl:M||pl,cand=[];
  for(const r of ROADS){if(!main.has(r)||!['street','a','b','lane'].includes(r.cls))continue;for(let i=3;i<r.n-3;i++){const q=r.pts[i],d=Math.hypot(q.x-C.x,q.z-C.z);if(d>(K.nv?560:1500)||q.br)continue;for(const e of[1,-1])for(const gap of[4,5.5])cand.push({r,i,q,e,gap,d:d+(gap>4?20:0)+(K.nv&&r.cls!=='street'?25:0)});}}
  cand.sort((a,b)=>a.d-b.d);
  const ok=c=>{const{r,i,q,e,gap}=c,nx=-q.tz*e,nz=q.tx*e,off=r.half+gap+D2,x=q.x+nx*off,z=q.z+nz*off,ox=-nx,oz=-nz,at=(u,v)=>[x+oz*u+ox*v,z-ox*u+oz*v];
   if(Math.abs(rawH(x,z)-q.y)>1.2||waterLevelAt(x,z)!==null||Math.abs(r.pts[i-2].y-r.pts[i+2].y)>(K.nv?.35:.5)||PADS_NEAR(x,z,10)||PARKS.some(P=>inPoly(x,z,P.P)))return null;
   if(SHELL_REQ.some(s=>Math.hypot(s.x-x,s.z-z)<30)||SHELLS.some(s=>Math.hypot(s.x-x,s.z-z)<30)||COURTS.some(s=>Math.hypot(s.cx-x,s.cz-z)<20)||HBLD.some(s=>Math.hypot(s.x-x,s.z-z)<30)||YARD_BITS.some(b=>Math.hypot(b.x-x,b.z-z)<20))return null;
   for(let u=-W2-.8;u<=W2+.81;u+=1.2)for(let v=-D2-.8;v<=D2+.81;v+=1.2){const[a,b]=at(u,v);if(nearRoad(a,b,1.2)||K.nv&&!nvClear(a,b,3)||collideWorld(a,b,.7,q.y+1).hit)return null;}
   for(let u=-6;u<=6;u++)for(let v=D2+.5;v<D2+gap-.5;v+=1){const[a,b]=at(u,v);if(collideWorld(a,b,.3,q.y+1).hit)return null;}
   return{x,z,ox,oz,y:q.y+(r.pave?.15:.03),gap,r};};
  for(const c of cand){const s=ok(c);if(s){K.s=s;break;}}
  if(K.s){const s=K.s;addPad(s.x,s.z,8,s.y-.12);plotTake(s.x,s.z,10);YARDS.push({x:s.x+s.ox*(D2+s.gap/2),z:s.z+s.oz*(D2+s.gap/2),r:8});}}}

/* ---------- the food ---------- */
/* lit by the room's own warm light wherever it is, with a shine on anything wet: sauce, oil, melted cheese */
const PZ_FOODM=o=>new THREE.ShaderMaterial({vertexColors:true,side:THREE.DoubleSide,defines:o.map?{PIC:1}:{},uniforms:{map:{value:o.map||null},uGl:{value:o.gl===undefined?.5:o.gl},uDay:{value:1}},
  vertexShader:'varying vec3 vN,vC,vW;varying vec2 vU;void main(){vU=uv;vC=color;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform sampler2D map;uniform float uGl,uDay;varying vec3 vN,vC,vW;varying vec2 vU;void main(){vec3 c=vC;
   #ifdef PIC
   vec4 t=texture2D(map,vU);if(t.a<.5)discard;c*=t.rgb;
   #endif
   vec3 n=normalize(vN),v=normalize(cameraPosition-vW);if(dot(n,v)<0.)n=-n;vec3 l=normalize(vec3(.35,1.,.25)),l2=normalize(vec3(-.6,.7,-.45));
   float d=.50+.42*max(0.,dot(n,l))+.16*max(0.,dot(n,l2));float wet=smoothstep(.12,.42,c.r-c.b)*uGl;
   float s=pow(max(0.,dot(n,normalize(l+v))),42.)*.55+pow(max(0.,dot(n,normalize(l2+v))),24.)*.22;gl_FragColor=vec4(c*vec3(1.05,.99,.90)*d*uDay+vec3(1.,.93,.8)*s*wet,1.);}`});
let _pzTopM=null;const pzTopMat=()=>_pzTopM||(_pzTopM=PZ_FOODM({gl:.55}));
const _pzc=new THREE.Color(),_pzd=new THREE.Color();
const PZ_RAMP=[[0,[.955,.90,.775]],[45,[.945,.85,.655]],[78,[.90,.69,.385]],[104,[.82,.52,.215]],[132,[.60,.325,.12]],[165,[.27,.14,.07]],[205,[.075,.06,.05]],[400,[.05,.045,.04]]];
function pzBake(c,out){let i=1;while(i<PZ_RAMP.length-1&&PZ_RAMP[i][0]<c)i++;const a=PZ_RAMP[i-1],b=PZ_RAMP[i],t=clamp((c-a[0])/(b[0]-a[0]),0,1);return out.setRGB(lerp(a[1][0],b[1][0],t),lerp(a[1][1],b[1][1],t),lerp(a[1][2],b[1][2],t));}
/* one piece of a topping, standing on y, turned by a. k how cooked (0 to 1 and on to burnt), s a number of its own so no two are alike */
const PZ_BIG=1.28;   /* a little larger than life, so they read from where you're standing */
function pzPiece(p,t,x,y,z,a,k,s){const k0=p.k;pzPiece_(p,t,x,y,z,a,k,s);const Q=p.p;for(let i=k0;i<p.k;i++){Q[i*3]=x+(Q[i*3]-x)*PZ_BIG;Q[i*3+1]=y+(Q[i*3+1]-y)*1.2;Q[i*3+2]=z+(Q[i*3+2]-z)*PZ_BIG;}}
function pzPiece_(p,t,x,y,z,a,k,s){const r=mulberry(Math.floor(s*977)+7),burn=smooth(1.35,2.1,k),C=h=>_pzd.set(h).lerp(_pzc.setRGB(.09,.06,.045),burn*.85+Math.min(.18,k*.12)).clone(),z1=.88+.24*r(),sh=1-.10*Math.min(1,k);p.at(x,y,z,a);
  const disc=(R,h0,h1,c,cr,cup)=>{const n=16,c0=p.k,cc=C(c),cd=C(cr||c);p.v(0,h1-(cup||0),0,0,1,0,cc);for(let i=0;i<=n;i++){const q=i/n*6.28319,X=Math.cos(q),Z=Math.sin(q),w=1+.05*Math.sin(q*3+s*9);p.v(X*R*.80*w,h1-(cup||0)*.55,Z*R*.80*w,0,1,0,cc);p.v(X*R*w,h1,Z*R*w,X*.5,.85,Z*.5,cd);p.v(X*R*w,h0,Z*R*w,X,0,Z,cd);const e=c0+1+i*3;if(i){p.i.push(c0,e,e-3,e-3,e,e+1,e-3,e+1,e-2,e-2,e+1,e+2,e-2,e+2,e-1);}}};
  const strip=(L,W,H,arc,c,cin)=>{const n=8,cc=C(c),cd=C(cin||c);let P0=null;for(let i=0;i<=n;i++){const q=(i/n-.5)*arc,R=arc?L/arc:1,X=arc?Math.sin(q)*R:(i/n-.5)*L,Z=arc?R-Math.cos(q)*R:0,nx=arc?Math.sin(q):0,nz=arc?-Math.cos(q):-1,w=W*(.55+.45*Math.sin(Math.PI*clamp(i/n,.12,.88)));const Q=[p.v(X+nx*w,0,Z+nz*w,nx,.2,nz,cc),p.v(X+nx*w*.8,H,Z+nz*w*.8,nx*.4,.9,nz*.4,cc),p.v(X-nx*w*.8,H*.9,Z-nz*w*.8,-nx*.4,.8,-nz*.4,cd),p.v(X-nx*w,0,Z-nz*w,-nx,.1,-nz,cd)];if(P0)for(let j=0;j<3;j++)p.i.push(P0[j],P0[j+1],Q[j+1],P0[j],Q[j+1],Q[j]);P0=Q;}};
  const chunk=(w,h,d,c,ct)=>{const q=()=>(r()-.5)*.25,A=[[-w*(1+q()),0,-d*(1+q())],[w*(1+q()),0,-d*(1+q())],[w*(1+q()),0,d*(1+q())],[-w*(1+q()),0,d*(1+q())]],B=A.map(v=>[v[0]*.86,h*(1+q()),v[2]*.86]),cc=C(c);for(let i=0;i<4;i++){const j=(i+1)%4;p.quad(A[j],A[i],B[i],B[j],cc);}p.quad(B[3],B[2],B[1],B[0],C(ct||c));};
  if(t==='p'){disc(.0205*sh*z1,.000,.0042+.004*Math.min(1,k),0xb23022,0x8e2418,.0035*Math.min(1,k));p.m.y+=.0004;for(let i=0;i<5;i++){const q=r()*6.28,R=.013*Math.sqrt(r());p.cbox(Math.cos(q)*R,.0046+.001*Math.min(1,k),Math.sin(q)*R,.0032,.0006,.0028,C(0xd8765a));}}
  else if(t==='m'){const c=C(0xe6d6b8),d=C(0xa98a62),f=(X,Z)=>[X*z1,0,Z*z1],o=[];for(let i=0;i<=10;i++){const q=Math.PI*(1+i/10);o.push([Math.cos(q)*.019,Math.sin(q)*.0135]);}const h=.0042;for(let i=0;i<10;i++){const A=o[i],B=o[i+1];p.tri([0,h,.001],[B[0],h,B[1]],[A[0],h,A[1]],c);p.quad([B[0],0,B[1]],[A[0],0,A[1]],[A[0],h,A[1]],[B[0],h,B[1]],d);p.quad([A[0]*.94,h+.0003,A[1]*.94],[B[0]*.94,h+.0003,B[1]*.94],[B[0],h+.0003,B[1]],[A[0],h+.0003,A[1]],d);}p.box(-.0062,0,-.001,.0062,h,.0165,c);p.box(-.0145,h,-.0012,.0145,h+.0006,.0014,d);}
  else if(t==='o'){p.geo(new THREE.TorusGeometry(.0082*z1,.0036,6,14),C(0x2a2622),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(0,.0036,0));}
  else if(t==='n'){const R=.013+.008*r();strip(R*2.2,.0017,.0042,2.6,0x8c3a72,0xe4c4d6);}
  else if(t==='g')strip(.034*z1,.0032,.0052,1.5+r()*.8,s*7%1<.5?0x3f8a34:0xc8341f,s*7%1<.5?0x9cc46a:0xe88a5a);
  else if(t==='h'){const c=C(0xe59a92),d=C(0xc9706c),n=5;const H=(i,j)=>.0030+.0035*Math.sin(i*2.1+s*9)*Math.cos(j*1.7+s*5)+.002,q=(i,j)=>[(i/n-.5)*.040*z1,H(i,j),(j/n-.5)*.034];for(let i=0;i<n;i++)for(let j=0;j<n;j++)p.quad(q(i,j+1),q(i+1,j+1),q(i+1,j),q(i,j),(i+j)%3?c:d);}
  else if(t==='s'){const c=C(0xa63a34),d=C(0xe8c2b4),n=6;const H=(i,j)=>.0032+.0055*Math.sin(i*1.7+s*9)*Math.cos(j*.9+s*5)+.003,q=(i,j)=>[(i/n-.5)*.056*z1,H(i,j),(j/n-.5)*.024];for(let i=0;i<n;i++)for(let j=0;j<n;j++)p.quad(q(i,j+1),q(i+1,j+1),q(i+1,j),q(i,j),j===n-1?d:(i+j)%4?c:C(0x8a2a28));}
  else if(t==='a')chunk(.0125*z1,.0085,.0095,0xf2c02e,0xf6d25a);
  else if(t==='b'){for(const w of[0,1.9,3.9].slice(0,1+Math.floor(s*5%3))){p.at(x+Math.cos(w)*.006,y+.0008*w,z+Math.sin(w)*.006,a+w);const c=C(k>.8?0x3a5a22:0x3f8a2c),d=C(k>.8?0x2f4a1c:0x2f7022),q=(u,v)=>[u*.0115*Math.sin(Math.PI*Math.min(.96,v*.92+.04)),.0022+.0058*Math.abs(u)*(1-.4*v)+.003*Math.sin(v*3),(v-.5)*.034];for(let i=0;i<5;i++)for(const u of[-1,0])p.quad(q(u,(i+1)/5),q(u+1,(i+1)/5),q(u+1,i/5),q(u,i/5),u<0?c:d);}}
  else if(t==='c'){for(let q=0;q<2;q++){p.at(x+(q?.009:-.004),y,z+(q?.005:-.004),a+q);p.geo(new THREE.TorusGeometry(.0052,.0020,5,10),C(0xd42a18),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(0,.0022,0));p.box(-.004,.0008,-.0006,.004,.0024,.0006,C(0xf0e0b0));}}
  else if(t==='y')strip(.052*z1,.0040,.0040,.9+r()*.9,0x7d5a46,0xb89684);
  else if(t==='u'){disc(.0165*sh*z1,0,.0065,0xb06a4a,0x7a3c26,0);for(let i=0;i<6;i++){const q=r()*6.28,R=.011*Math.sqrt(r());p.cbox(Math.cos(q)*R,.0066,Math.sin(q)*R,.003,.0006,.003,C(0xe8b898));}}
  else if(t==='t'){disc(.0215*sh*z1,0,.0034,k>.75?0xe2b04a:0xf0dc96,k>.6?0xb87a2c:0xd8b86a,0);}
  else if(t==='r'){const c=C(0x4a6a42),L=.034*z1;p.tube([-L/2,.003,0],[L/2,.004,0],.0010,.0008,4,C(0x6a5a3a));for(let i=0;i<9;i++)for(const e of[-1,1]){const X=-L/2+L*(i+.5)/9;p.tube([X,.0035,0],[X+.004,.0062,e*.0085],.0012,.0004,4,c);}}
  else if(t==='i'){for(let q=0;q<4;q++)p.geo(new THREE.SphereGeometry(.0050-.0006*(q&1),8,6),C(q%3?0xb0152a:0xc92a3a),new THREE.Matrix4().setPosition([-.006,.006,.001,-.002][q],.0042,[-.003,-.002,.007,-.010][q]));}
  else if(t==='f'){strip(.042*z1,.0052,.0058,2.0,0xb8402c,0xf4e6b4);}
  else if(t==='l'){for(let q=0;q<2;q++)p.geo(new THREE.SphereGeometry(1,8,6),C(q?0x9a6a3c:0xb48250),new THREE.Matrix4().makeScale(.0095*z1,.0052,.0062).setPosition(q*.011-.005,.0046,q*.006));p.box(-.010,.0085,-.001,.006,.0098,.001,C(0x6e4524));}
  else if(t==='d'){disc(.0145*z1,0,.0034,0xa8bc5c,0x5d7a2c,0);for(let i=0;i<5;i++){const q=i*1.257;p.cbox(Math.cos(q)*.007,.0036,Math.sin(q)*.007,.0034,.0006,.0018,C(0xdde2a0));}}
  else if(t==='z'||t==='Z'){const c=C(t==='z'?0xf6efdc:0xf2d489);for(let i=0;i<7;i++){const q=r()*3.14,X=(r()-.5)*.034,Z=(r()-.5)*.034,l=.007+r()*.007;p.tube([X-Math.cos(q)*l,.002+r()*.003,Z-Math.sin(q)*l],[X+Math.cos(q)*l,.002+r()*.004,Z+Math.sin(q)*l],.0015,.0013,4,c);}}
  p.m=null;}

/* ---------- a pizza ----------
   r: twelve radii, how far the edge is from the middle, in metres. holes [direction, patched]. sa sauce, sp where it went, tp every
   topping in the order it went on [kind,x,z], ck how cooked each eighth is (95 is just right), cuts [angle, offset]. box 0 bare, 1 boxed, 2 on a plate.
   pl where it is: one of the places above, h in somebody's hands (hold says whose), t on a customer's table, x gone.
   since: when it went where it is; out: when it came out of the oven; both in seconds of the shift. by: the slot of whoever touched it last. */
const PZ_R=.26,PZ_S=.205,pzq=v=>Math.round((clamp(v,-PZ_S,PZ_S)+PZ_S)/(2*PZ_S)*90)/90*2*PZ_S-PZ_S;
function pzNew(id,tk){return{id,v:0,by:0,pl:'A',hold:0,tk,ro:0,since:0,out:0,box:0,r:new Array(12).fill(.058),holes:[],sa:'',sp:[],tp:[],ck:new Array(8).fill(0),cuts:[]};}
const pzP=v=>c1((v+PZ_S)/(2*PZ_S)*90),pzU=(s,i)=>d1(s,i)/90*2*PZ_S-PZ_S;
const pzPack=it=>it.id+c2(it.v)+c1(it.by)+it.pl+c1(it.hold)+c1(it.tk)+c2((((it.ro%6.28319)+6.28319)%6.28319)*1000)+c2(it.since*10)+c2(it.out*10)+c1(it.box)+it.r.map(r=>c1(r/PZ_R*90)).join('')+'!'+it.holes.map(h=>c1(h[0]*14)+c1(h[1]?1:0)).join('')+'!'+it.sa+it.sp.map(p=>pzP(p[0])+pzP(p[1])).join('')+'!'+it.tp.map(p=>p[0]+pzP(p[1])+pzP(p[2])).join('')+'!'+it.ck.map(c=>c1(c/3)).join('')+'!'+it.cuts.map(c=>c1(c[0]*28)+c1((c[1]+.1)*450)).join('');
function pzUnpack(s){const f=s.split('!'),h=f[0];if(f.length!==6||h.length!==29||!/^[a-z0-9]{3}$/.test(h.slice(0,3))||!/^[ABCDFGH123htx]$/.test(h[6]))return null;
  const it=pzNew(h.slice(0,3),d1(h,8));Object.assign(it,{v:d2(h,3),by:d1(h,5),pl:h[6],hold:d1(h,7),ro:d2(h,9)/1000,since:d2(h,11)/10,out:d2(h,13)/10,box:Math.min(2,d1(h,15))});
  for(let i=0;i<12;i++)it.r[i]=Math.max(.03,d1(h,16+i)/90*PZ_R);for(let i=0;i+1<f[1].length&&i<8;i+=2)it.holes.push([d1(f[1],i)/14,d1(f[1],i+1)>0]);
  if(PZ_SAUCE[f[2][0]]){it.sa=f[2][0];for(let i=1;i+1<f[2].length&&i<80;i+=2)it.sp.push([pzU(f[2],i),pzU(f[2],i+1)]);}
  for(let i=0;i+2<f[3].length&&i<150;i+=3)if(PZ_TOP_N[f[3][i]])it.tp.push([f[3][i],pzU(f[3],i+1),pzU(f[3],i+2)]);
  for(let i=0;i<8;i++)it.ck[i]=d1(f[4],i)*3;for(let i=0;i+1<f[5].length&&i<12;i+=2)it.cuts.push([d1(f[5],i)/28,d1(f[5],i+1)/450-.1]);return it;}
/* the edge in any direction, smoothed between the twelve */
function pzEdge(it,a){const q=((a/6.28319%1)+1)%1*12,i=Math.floor(q),t=q-i,R=it.r,p0=R[(i+11)%12],p1=R[i%12],p2=R[(i+1)%12],p3=R[(i+2)%12];return p1+.5*t*(p2-p0+t*(2*p0-5*p1+4*p2-p3+t*(3*(p1-p2)+p3-p0)));}
const pzAvg=it=>it.r.reduce((a,b)=>a+b,0)/12;
/* how cooked it is now: an even heat from above, and a fiercer one from the side the fire's on */
function pzCook(it,t){if(!PZ_SPOT[it.pl])return it.ck;const[x,z]=PZ_SPOT[it.pl],fx=PZ_FIRE[0]-x,fz=PZ_FIRE[1]-z,l=Math.hypot(fx,fz),near=1.16-.22*(l-.75),dt=Math.max(0,t-it.since);
  return it.ck.map((c,i)=>{const a=i/8*6.28319,d=(Math.cos(a-it.ro)*fx+Math.sin(a-it.ro)*fz)/l;return Math.min(270,c+dt*3.05*near*(1+.52*d));});}
const pzMean=c=>c.reduce((a,b)=>a+b,0)/c.length;
/* how hot, out of 100, once it's out. Norvale takes more out of it, and so does having no box */
const pzHeat=(K,it,t)=>!it.out?100:Math.round(100*Math.exp(-(t-it.out)/(it.box===1?K.nv?205:300:K.nv?170:230)));
const heatWord=h=>h>=80?'Piping hot':h>=62?'Hot':h>=45?'Warm':h>=28?'Lukewarm':'Cold';

/* ---- what it looks like ---- */
const PZ_PX=512,PZ_SC=PZ_PX/.44,PZ_NA=48,PZ_RINGS=[0,.30,.58,.80,.865,.91,.95,.98,1,.965];
let _pzid=null;function pzCanvas(){const c=document.createElement('canvas');c.width=c.height=PZ_PX;return c;}
const pzHash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v);};
function pzPaint(it,V,ck){const g=V.c.getContext('2d'),N=96,av=pzMean(ck),R=pzAvg(it),sd=(it.id.charCodeAt(0)*7+it.id.charCodeAt(1)*13+it.id.charCodeAt(2))%97;
  /* the dough: coloured by how cooked that side is, more at the rim */
  if(!_pzid){const c=document.createElement('canvas');c.width=c.height=N;_pzid={c,g:c.getContext('2d')};_pzid.d=_pzid.g.createImageData(N,N);}
  const D=_pzid.d.data;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*.44-.22,z=(j+.5)/N*.44-.22,a=Math.atan2(z,x),rr_=Math.hypot(x,z),e=rr_/pzEdge(it,a),q=((a/6.28319%1)+1)%1*8,k=Math.floor(q),c=lerp(ck[k%8],ck[(k+1)%8],q-k),n=vnoise(x*52+sd,z*52)*.6+vnoise(x*130+sd,z*130)*.4,rim=smooth(.80,.93,e);
    pzBake(Math.max(0,c*(lerp(.62,1.10,rim)+(n-.5)*lerp(.25,.7,rim))),_pzc);const o=(j*N+i)*4,s=lerp(1,.88+.16*n,1-smooth(30,90,c));D[o]=255*Math.min(1,_pzc.r*s);D[o+1]=255*Math.min(1,_pzc.g*s);D[o+2]=255*Math.min(1,_pzc.b*s);D[o+3]=255;}
  _pzid.g.putImageData(_pzid.d,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.imageSmoothingEnabled=true;g.drawImage(_pzid.c,0,0,PZ_PX,PZ_PX);
  const X=v=>PZ_PX/2+v*PZ_SC;
  /* leopard spots along the crust once it's getting there */
  for(let i=0;i<70;i++){const a=pzHash(i,sd)*6.283,c=ck[Math.floor(a/6.28319*8)%8],o=smooth(62,125,c)*(.35+.65*pzHash(i,3));if(o<.05)continue;const R1=pzEdge(it,a)*(.885+.10*pzHash(i,5));g.fillStyle='rgba(52,24,10,'+(o*.62).toFixed(2)+')';g.beginPath();g.ellipse(X(Math.cos(a)*R1),X(Math.sin(a)*R1),2+pzHash(i,7)*6.5,1.5+pzHash(i,8)*4,a,0,7);g.fill();}
  if(av<20)for(let i=0;i<60;i++){const a=pzHash(i,sd+1)*6.283,q=Math.sqrt(pzHash(i,9))*R;g.fillStyle='rgba(255,253,246,'+(.12+.25*pzHash(i,4)).toFixed(2)+')';g.beginPath();g.arc(X(Math.cos(a)*q),X(Math.sin(a)*q),3+pzHash(i,2)*9,0,7);g.fill();}
  /* sauce: every place the ladle went */
  if(it.sp.length){const[,c0,c1_]=PZ_SAUCE[it.sa],dk=smooth(60,170,av),B=.0285*PZ_SC,pale='wv'.includes(it.sa),all=(R1,f)=>{g.fillStyle=f;for(const[x,z]of it.sp){g.beginPath();g.arc(X(x),X(z),R1,0,7);g.fill();}};all(B*1.05,c1_);all(B*.94,c0);
    /* the track of the ladle, going round */
    for(const[w,o,c]of[[15,0,pale?'rgba(196,172,122,.20)':'rgba(70,6,2,.16)'],[6,-5,pale?'rgba(255,253,244,.55)':'rgba(255,150,96,.20)']]){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();it.sp.forEach(([x,z],i)=>{const q=it.sp[i-1];g[q&&Math.hypot(q[0]-x,q[1]-z)<.06?'lineTo':'moveTo'](X(x)+o,X(z)+o);});g.stroke();}
    for(let i=0;i<it.sp.length;i++){const[x,z]=it.sp[i];for(let q=0;q<5;q++){const a=pzHash(i,q)*6.28,d=pzHash(i,q+9)*B*.8;g.fillStyle=it.sa==='t'?q>2?'rgba(110,16,6,.40)':'rgba(70,90,30,.55)':it.sa==='e'?'rgba(214,224,150,.6)':it.sa==='q'?'rgba(150,50,90,.5)':'rgba(120,130,70,.4)';g.fillRect(X(x)+Math.cos(a)*d,X(z)+Math.sin(a)*d,2.6,2);}}
    if(dk>.02){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(40,16,6,'+(dk*.55).toFixed(2)+')';g.beginPath();for(const[x,z]of it.sp){g.moveTo(X(x)+B*.9,X(z));g.arc(X(x),X(z),B*.9,0,7);}g.fill();g.globalCompositeOperation='source-over';}}
  /* cheese that has melted runs together, blisters and browns */
  const melt=smooth(24,58,av);if(melt>.02){const Ch=it.tp.filter(p=>p[0]==='z'||p[0]==='Z');for(const pass of[0,1,2])for(const[t,x,z]of Ch){const c=ck[Math.floor((((Math.atan2(z,x)/6.28319)%1)+1)%1*8)%8],br=smooth(88,150,c),B=(.020+.013*melt)*PZ_SC;pzBake(lerp(26,118,br),_pzc);const y=t==='Z'?.90:1,f=(q,al)=>'rgba('+[_pzc.r*q*255,_pzc.g*q*(t==='Z'?.94:1)*255,_pzc.b*q*(t==='Z'?.70:1.02)*255].map(v=>Math.round(Math.min(255,v))).join()+','+al.toFixed(2)+')';
      for(let q=0;q<4;q++){const a=pzHash(x*999,q+z*777)*6.28,d=q?B*.55:0,px=X(x)+Math.cos(a)*d,pz=X(z)+Math.sin(a)*d,b=B*(q?.62:.9);if(pass<2){g.fillStyle=pass?f(1,melt):f(.78*y,melt*.8);g.beginPath();g.arc(px,pz,pass?b:b*1.09,0,7);g.fill();}else{const s=g.createRadialGradient(px-b*.25,pz-b*.25,0,px,pz,b*.8);s.addColorStop(0,'rgba(255,252,236,'+(.30*melt).toFixed(2)+')');s.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=s;g.beginPath();g.arc(px,pz,b*.8,0,7);g.fill();}}
      if(pass>1&&br>.05)for(let q=0;q<4;q++){const a=pzHash(x*333,q)*6.28,d=pzHash(z*333,q)*B*.8;g.fillStyle='rgba(120,58,16,'+(br*.55).toFixed(2)+')';g.beginPath();g.ellipse(X(x)+Math.cos(a)*d,X(z)+Math.sin(a)*d,2+pzHash(q,x)*5,2+pzHash(q,z)*3.4,a,0,7);g.fill();}}}
  /* oil and shadow under the toppings */
  for(const[t,x,z]of it.tp)if(t!=='z'&&t!=='Z'){g.fillStyle='rgba(60,20,6,.20)';g.beginPath();g.arc(X(x)+2,X(z)+2,t==='p'||t==='t'?26:19,0,7);g.fill();}
  /* cuts */
  for(const[a,o]of it.cuts){const nx=-Math.sin(a),nz=Math.cos(a),dx=Math.cos(a),dz=Math.sin(a),L=.21;for(const[w,c]of[[7,'rgba(248,226,170,.75)'],[3.6,'rgba(48,26,14,.95)']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(X(nx*o-dx*L),X(nz*o-dz*L));g.lineTo(X(nx*o+dx*L),X(nz*o+dz*L));g.stroke();}}
  /* holes go right through; patches are a lump with a crease round it */
  for(const[a,ok]of it.holes){const R1=pzEdge(it,a)*.56,x=X(Math.cos(a)*R1),z=X(Math.sin(a)*R1);if(ok){g.fillStyle='rgba(150,112,62,.45)';g.beginPath();g.ellipse(x,z,30,24,a,0,7);g.fill();pzBake(av*.75,_pzc);g.fillStyle='rgb('+[_pzc.r,_pzc.g*.98,_pzc.b*.95].map(v=>Math.round(v*248)).join()+')';g.beginPath();g.ellipse(x-1,z-2,25,19,a,0,7);g.fill();g.strokeStyle='rgba(150,112,62,.5)';g.lineWidth=2;for(let q=0;q<4;q++){g.beginPath();g.moveTo(x+Math.cos(q*1.6)*6,z+Math.sin(q*1.6)*5);g.lineTo(x+Math.cos(q*1.6+.2)*21,z+Math.sin(q*1.6+.2)*16);g.stroke();}}
    else{g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.beginPath();for(let q=0;q<=14;q++){const b=q/14*6.283,w=22+7*Math.sin(b*3+a*5)+4*Math.sin(b*7);g[q?'lineTo':'moveTo'](x+Math.cos(b)*w*1.25,z+Math.sin(b)*w*.85);}g.fill();g.globalCompositeOperation='source-over';}}
  V.t.needsUpdate=true;}
/* thickness in the middle: the same lump of dough whatever size you make it */
const pzThick=R=>clamp(.00050/(Math.PI*R*R),.0042,.050);
function pzShape(it,V,ck,eat){const R=pzAvg(it),ball=smooth(.108,.062,R),h0=pzThick(R),av=pzMean(ck),puff=.0125*smooth(8,70,av),G=V.base.geometry,n=PZ_RINGS.length,P0=[],U=[],Cc=[],I=[];
  for(let i=0;i<=PZ_NA;i++){const a=i/PZ_NA*6.28319,e=pzEdge(it,a),ca=Math.cos(a),sa=Math.sin(a),lump=.75+.5*pzHash(i%PZ_NA,it.id.charCodeAt(2)),c=ck[Math.floor(i/PZ_NA*8)%8];
    PZ_RINGS.forEach((f,j)=>{let h=h0;const rim=Math.sin(Math.PI*clamp((f-.80)/.20,0,1));h+=rim*(.0052+puff*lump)*(1-ball);if(f>=1)h=j===n-1?0:h0*.45;h=lerp(h,j===n-1?0:h0*Math.sqrt(Math.max(0,1-Math.pow(f*.985,2.4))),ball);P0.push(ca*e*f,h,sa*e*f);U.push(.5+ca*e*f/.44,.5-sa*e*f/.44);const s=j===n-1?.55:f>=1?.78:1;Cc.push(s,s,s);
      if(i&&j&&!(eat&&(i-.5)/PZ_NA<eat)){const b=i*n+j,a0=(i-1)*n+j;I.push(a0-1,b,a0,a0-1,b-1,b);}});}
  G.setAttribute('position',new THREE.Float32BufferAttribute(P0,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));G.setIndex(I);G.computeVertexNormals();
  /* the seam where it joins up */
  {const N=G.attributes.normal;for(let j=0;j<n;j++){const q=PZ_NA*n+j,x=N.getX(j)+N.getX(q),y=N.getY(j)+N.getY(q),z=N.getZ(j)+N.getZ(q),l=Math.hypot(x,y,z)||1;N.setXYZ(j,x/l,y/l,z/l);N.setXYZ(q,x/l,y/l,z/l);}}V.h=h0;}
function pzTops(it,V,ck,eat){const p=new GB(),av=pzMean(ck),melted=av>40;it.tp.forEach(([t,x,z],i)=>{const ch=t==='z'||t==='Z',a=((Math.atan2(z,x)/6.28319)%1+1)%1;if(ch&&melted||eat&&a<eat)return;const e=pzEdge(it,a*6.28319),d=Math.hypot(x,z)/e;if(d>1.0)return;
    /* anything the cheese went on top of sits down into it */
    const under=!ch&&it.tp.some((q,j)=>j>i&&(q[0]==='z'||q[0]==='Z')&&Math.hypot(q[1]-x,q[2]-z)<.026);pzPiece(p,t,x,V.h+(d>.84?.005:0)+(under&&melted?-.0042:0)+(ch?.0008:0),z,i*2.4+x*40,ck[Math.floor(a*8)%8]/95,pzHash(i,it.id.charCodeAt(1)));});
  V.tops.geometry.dispose();V.tops.geometry=p.build();V.tops.geometry.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(p.k*2),2));V.tops.visible=p.k>0;}
const _pzFree=[];   /* pictures to use again */
function pzView(){const q=_pzFree.pop(),c=q?q.c:pzCanvas(),t=q?q.t:new THREE.CanvasTexture(c);t.anisotropy=4;const V={c,t,g:new THREE.Group(),h:.01,key:''};V.mat=PZ_FOODM({map:t,gl:.62});V.base=new THREE.Mesh(new THREE.BufferGeometry(),V.mat);V.tops=new THREE.Mesh(new THREE.BufferGeometry(),pzTopMat());V.base.frustumCulled=V.tops.frustumCulled=false;V.p=new THREE.Group();V.p.add(V.base,V.tops);V.g.add(V.p);return V;}
function pzDrop(V){if(V.g.parent)V.g.parent.remove(V.g);V.base.geometry.dispose();V.tops.geometry.dispose();V.mat.dispose();_pzFree.push({c:V.c,t:V.t});}
/* redraw whatever has changed, and nothing else */
function pzDraw(it,V,ck,eat){const st=Math.round(pzMean(ck)/3.5)+','+Math.round(ck[0]/14)+','+Math.round(ck[2]/14)+','+Math.round(ck[4]/14)+','+Math.round(ck[6]/14),sh=it.r.map(r=>Math.round(r*900)).join()+'|'+it.holes.join()+'|'+(eat||0),a=sh+st+it.sa+it.sp.length+'|'+it.tp.length+'|'+it.cuts.length+'|'+(it.rev||0);if(a===V.key)return;const Q=V.q||{};V.key=a;
  if(Q.sh!==sh||Q.st!==st)pzShape(it,V,ck,eat);
  if(!Q.a||Q.tp!==it.tp.length||Q.st!==st||Q.sh!==sh)pzTops(it,V,ck,eat);
  pzPaint(it,V,ck);V.q={a,sh,st,tp:it.tp.length};}

/* ---------- the buildings ----------
   The same room twice: brick, plaster and green tiles under a terracotta roof in Aldbury; stone, pine and snow in Varnholt */
const PZ_LOOK=[{tile:0x2f6a55,wall:0xf0dcb4,dado:0x2f6a55,oak:0x8a5a34,dk:0x4a2c1a,chk:[0xb4593c,0xead9b8],ceil:0xf3e9d4,brick:[0xb4563a,0xc46a48,0xa04a32,0xcf7a54],mortar:0xd8c8ac,frame:0x2f5a44,cloth:[0xc4392c,0xf4ecdc],amb:0x6e6256,lamp:0xffd9a2},
 {tile:0x6e7f86,wall:0xeadfc8,dado:0x8a5c36,oak:0xa87444,dk:0x4e3018,chk:[0x9a6e42,0x8a5f38],ceil:0xa87848,brick:[0x8d8a82,0x9c988e,0x7d7a72,0xaaa598],mortar:0xc9c2b2,frame:0x8a2436,cloth:[0x8a2436,0xf0ead8],amb:0x665c52,lamp:0xffd09a}];
const pzFlameTex=(g,x,y,s,c0,c1_)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=c0;g.beginPath();g.moveTo(0,-1);g.bezierCurveTo(.15,-.55,.72,-.30,.60,.30);g.bezierCurveTo(.52,.78,.22,1,0,1);g.bezierCurveTo(-.32,1,-.64,.70,-.58,.25);g.bezierCurveTo(-.55,-.02,-.36,-.10,-.30,-.40);g.bezierCurveTo(-.12,-.22,-.02,-.55,0,-1);g.fill();g.fillStyle=c1_;g.beginPath();g.moveTo(.05,-.18);g.bezierCurveTo(.12,.15,.38,.25,.28,.60);g.bezierCurveTo(.20,.90,-.24,.92,-.30,.58);g.bezierCurveTo(-.34,.30,-.04,.18,.05,-.18);g.fill();g.restore();};
const pzSign=K=>canTex(1280,230,(g,w,h)=>{const v=K.nv;g.fillStyle=v?'#5a3218':'#1f4a3a';g.fillRect(0,0,w,h);if(v){const q=mulberry(9);for(let k=0;k<40;k++){g.strokeStyle='rgba(30,14,6,'+(.1+q()*.2)+')';g.lineWidth=1+q()*4;const y=q()*h;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y-12+q()*24,w*.7,y-12+q()*24,w,y);g.stroke();}}g.strokeStyle=v?'#e8cf94':'#e8b85a';g.lineWidth=6;g.strokeRect(14,14,w-28,h-28);
  for(const s of[-1,1])pzFlameTex(g,w/2+s*(w*.5-105),h/2-2,74,'#e8622a','#ffd15a');g.textAlign='center';g.textBaseline='middle';g.fillStyle=v?'#f6dfa6':'#fff0d0';g.font='italic 700 '+(v?112:122)+'px Georgia, serif';g.fillText(K.name,w/2,h*.42);g.font='700 34px Rubik, sans-serif';g.fillStyle=v?'#e8cf94':'#f2b95a';g.fillText(v?'STONE, FIRE, DOUGH, CHEESE':'WOOD-FIRED PIZZA, EAT IN OR RUN OFF WITH IT',w/2,h*.80);});
const pzMenuTex=K=>canTex(640,760,(g,w,h)=>{g.fillStyle=K.nv?'#4a2c16':'#5a3a24';g.fillRect(0,0,w,h);g.fillStyle='#1f2623';g.fillRect(16,16,w-32,h-32);g.textBaseline='middle';g.textAlign='center';g.fillStyle='#f2b95a';g.font='italic 700 58px Georgia, serif';g.fillText('Pizza',w/2,66);pzFlameTex(g,w/2-120,62,26,'#e8622a','#ffd15a');pzFlameTex(g,w/2+120,62,26,'#e8622a','#ffd15a');
  K.menu.forEach(([n,s,t],i)=>{const y=134+i*58;g.textAlign='left';g.fillStyle='#f3ecd8';g.font='700 27px Rubik, sans-serif';g.fillText(n,44,y);g.textAlign='right';g.fillText('£'+(8+t.length),w-44,y);g.textAlign='left';g.fillStyle='#a9b3a4';g.font='500 18px Rubik, sans-serif';let q=(s==='t'?'':PZ_SAUCE[s][0]+', ')+[...t].map(c=>PZ_TOP_N[c]).join(', ');g.fillText(q,44,y+24);});});
/* rough stone, the height the walls need, painted with its own joints */
function pzStone(e,x0,x1,y0,y1,z,s,r){const C=[0x8d8a82,0x9c988e,0x7d7a72,0xaaa598,0x86806f],q=(a,b,c,d,k)=>s>0?e.quad(a,b,c,d,k):e.quad(b,a,d,c,k);q([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],0xb9b2a2);for(let y=y0;y<y1-.05;){const h=Math.min(.20+r()*.10,y1-y);for(let x=x0;x<x1-.03;){const w=Math.min(.26+r()*.34,x1-x),o=z+s*(.012+r()*.02);q([x+.012,y+.012,o],[x+w-.012,y+.012,o],[x+w-.016,y+h-.012,o],[x+.016,y+h-.012,o],C[Math.floor(r()*5)]);x+=w;}y+=h;}}
const PZ_WINS=[[-5.2,.9,.78,2.62],[4.55,5.75,.95,2.45]],PZ_DOOR=[2.3,3.7,2.35];
function pzOutside(K,g){const v=K.nv,H=3.85,hx=PZ_HX,hz=PZ_HZ,T=.3,e=new GB(),L=PZ_LOOK[v],r=mulberry(31+v),W=v?0x7a4e2c:K.tint,WH=new THREE.Color(W),frame=L.frame;
  /* the front with its holes, then the other three */
  const F=(a,b,y0,y1)=>{if(b-a<.01||y1-y0<.01)return;e.box(a,y0,hz-T,b,y1,hz,WH,true);};
  const cuts=[-hx,PZ_WINS[0][0],PZ_WINS[0][1],PZ_DOOR[0],PZ_DOOR[1],PZ_WINS[1][0],PZ_WINS[1][1],hx];F(cuts[0],cuts[1],-1.2,H);F(cuts[2],cuts[3],-1.2,H);F(cuts[4],cuts[5],-1.2,H);F(cuts[6],cuts[7],-1.2,H);
  for(const[a,b,y0,y1]of PZ_WINS){F(a,b,-1.2,y0);F(a,b,y1,H);}F(PZ_DOOR[0],PZ_DOOR[1],PZ_DOOR[2],H);e.box(PZ_DOOR[0]-.1,-1.2,hz-T,PZ_DOOR[1]+.1,.02,hz+.45,0x8a8378,true);
  e.box(-hx,-1.2,-hz,hx,H,-hz+T,WH);for(const s of[-1,1])e.box(s<0?-hx:hx-T,-1.2,-hz,s<0?-hx+T:hx,H,hz,WH);
  if(v){/* stone to waist height all round, logs above */
    const Y=1.0;pzStone(e,-hx-.03,PZ_WINS[0][0]-.08,-.6,Y,hz+.03,1,r);pzStone(e,PZ_WINS[0][0]-.08,PZ_WINS[0][1]+.08,-.6,PZ_WINS[0][2]-.06,hz+.03,1,r);pzStone(e,PZ_WINS[0][1]+.08,PZ_DOOR[0]-.1,-.6,Y,hz+.03,1,r);pzStone(e,PZ_DOOR[1]+.1,hx+.03,-.6,.88,hz+.03,1,r);pzStone(e,-hx-.03,hx+.03,-.9,Y,-hz-.03,-1,r);
    for(const s of[-1,1]){const p=new GB();pzStone(p,-hz,hz,-.9,Y,0,1,r);e.geo(p.build(),(C,x,y,z,i)=>C.setRGB(p.c[p.i[i]*3],p.c[p.i[i]*3+1],p.c[p.i[i]*3+2]),new THREE.Matrix4().makeRotationY(s*Math.PI/2).setPosition(s*(hx+.03),0,0));}
    for(let k=0;k<11;k++){const y=1.12+k*.26;const seg=(a,b,z)=>{if(b-a>.05)e.tube([a,y,z],[b,y,z],.135,.135,7,k%2?0x7e5230:0x6e4626);};if(y>PZ_WINS[0][3]+.08)seg(-hx,hx,hz);else{seg(-hx,PZ_WINS[0][0]-.06,hz);seg(PZ_WINS[0][1]+.06,PZ_DOOR[0]-.08,hz);if(y<PZ_WINS[1][3]+.06){seg(PZ_DOOR[1]+.08,PZ_WINS[1][0]-.06,hz);seg(PZ_WINS[1][1]+.06,hx,hz);}else seg(PZ_DOOR[1]+.08,hx,hz);}seg(-hx,hx,-hz);for(const s of[-1,1])e.tube([s*hx,y+.06,-hz-.22],[s*hx,y+.06,hz+.22],.135,.135,7,k%2?0x74492a:0x80542f);}}
  else{for(const s of[-1,1])e.box(Math.min(s*hx,s*(hx+.04)),-1,-hz-.04,Math.max(s*hx,s*(hx+.04)),.45,hz+.04,0x9a5a42);e.box(-hx,-1,-hz-.04,hx,.45,-hz,0x9a5a42);for(const[a,b]of[[-hx-.04,PZ_DOOR[0]-.12],[PZ_DOOR[1]+.12,hx+.04]])e.box(a,-1,hz,b,.45,hz+.04,0x9a5a42);
    /* brick corners and a few honest patches where the plaster has gone */
    const bk=(x,y,z,w,s)=>e.box(x-w/2,y,z-(s>0?0:.02),x+w/2,y+.075,z+(s>0?.02:0),L.brick[Math.floor(r()*4)],true);for(const s of[-1,1])for(let k=0;k<20;k++)bk(s*(hx-.17-(k%2)*.05),.47+k*.165,hz,.32+(k%2)*.1,1);for(const[X,Y]of[[1.55,1.0],[-5.85,2.7],[6.1,2.9]])for(let k=0;k<14;k++)bk(X+((k%3)-1)*.23+(Math.floor(k/3)%2)*.1,Y+Math.floor(k/3)*.085,hz,.21,1);}
  /* frames, sills, the open door */
  for(const[a,b,y0,y1]of PZ_WINS){const Q=(x0,x1,q0,q1)=>e.box(x0,q0,hz-.22,x1,q1,hz+.06,frame,true);Q(a-.02,a+.07,y0,y1);Q(b-.07,b+.02,y0,y1);Q(a,b,y0-.02,y0+.06);Q(a,b,y1-.06,y1+.04);const n=Math.max(1,Math.round((b-a)/1.25));for(let k=1;k<n;k++)Q(lerp(a,b,k/n)-.025,lerp(a,b,k/n)+.025,y0,y1);Q(a,b,y1-.50,y1-.46);e.box(a-.1,y0-.10,hz-.05,b+.1,y0-.01,hz+.18,v?L.dk:0xe6d8bc,true);}
  e.box(PZ_DOOR[0]-.10,0,hz-.24,PZ_DOOR[0],PZ_DOOR[2]+.09,hz+.07,frame,true);e.box(PZ_DOOR[1],0,hz-.24,PZ_DOOR[1]+.10,PZ_DOOR[2]+.09,hz+.07,frame,true);e.box(PZ_DOOR[0],PZ_DOOR[2],hz-.24,PZ_DOOR[1],PZ_DOOR[2]+.09,hz+.07,frame,true);
  /* a flower box, or logs for the oven under the window */
  if(!v){e.box(-4.9,.42,hz+.04,.6,.66,hz+.30,0x6a4327,true);for(let k=0;k<74;k++){const x=-4.8+r()*5.3,z=hz+.08+r()*.18,h=.10+r()*.13;e.tri([x-.06,.64,z],[x+.06,.64,z],[x+(r()-.5)*.08,.66+h,z],0x5a7a34);e.tri([x+.06,.64,z],[x-.06,.64,z],[x+(r()-.5)*.08,.66+h,z],0x46642a);if(k%2)e.cbox(x,.67+h,z,.055,.05,.055,[0xd8402c,0xe8622a,0xf0c23a][k%3],true);}}
  else{e.box(-4.9,0,hz+.05,.4,.06,hz+.44,0x4a3018,true);for(let j=0;j<4;j++)for(let k=0;k<26;k++){const q=((j*31+k*17)%11)/11;e.tube([-4.8+k*.20+(j%2)*.1,.15+j*.16,hz+.07],[-4.8+k*.20+(j%2)*.1,.15+j*.16,hz+.40+q*.05],.085,.08,7,new THREE.Color(q>.5?0x7a5230:0x94683c),true);}}
  /* roof */
  const y0=H-.02,ov=.55;if(!v){const rise=1.75,yr=y0+rise,ze=hz+ov,xe=hx+ov,xr=hx-3.2,n=13,cs=[0xb8593a,0xa84e32,0xc46644,0xae5438];for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n,y=q=>y0+rise*q,Z=q=>ze*(1-q),X=q=>lerp(xe,xr,q),d=.05;for(const s of[-1,1]){const m=22,x0=q=>-X(q);for(let i=0;i<m;i++){const u=i/m,w=(i+1)/m,c=cs[(i*7+k*3+(s>0?0:2))%4],P_=(q,t,h)=>[lerp(-X(q),X(q),t),y(q)+h,s*Z(q)];s>0?e.quad(P_(a,u,d),P_(a,w,d),P_(b,w,.0),P_(b,u,.0),c):e.quad(P_(a,w,d),P_(a,u,d),P_(b,u,.0),P_(b,w,.0),c);}
        const R=(q,t,h)=>[s*X(q),y(q)+h,lerp(-Z(q),Z(q),t)];for(let i=0;i<18;i++){const u=i/18,w=(i+1)/18,c=cs[(i*5+k*3+1)%4];s>0?e.quad(R(a,w,d),R(a,u,d),R(b,u,0),R(b,w,0),c):e.quad(R(a,u,d),R(a,w,d),R(b,w,0),R(b,u,0),c);}}}
      e.quad([-xe,y0-.02,-ze],[xe,y0-.02,-ze],[xe,y0-.02,ze],[-xe,y0-.02,ze],0x6a4a30);for(const s of[-1,1]){e.box(-xe,y0-.13,s*ze-.04,xe,y0+.05,s*ze+.04,0x5a3a24,true);e.box(s*xe-.04,y0-.13,-ze,s*xe+.04,y0+.05,ze,0x5a3a24,true);}e.tube([-xr,yr+.02,0],[xr,yr+.02,0],.10,.10,8,0xa04a30,true);
      e.box(-3.75,2,-4.65,-3.05,6.35,-3.95,0xa85a3c);e.box(-3.83,6.35,-4.73,-2.97,6.47,-3.87,0x8a8378,true);for(const x of[-3.55,-3.25])e.tube([x,6.45,-4.3],[x,6.75,-4.3],.10,.085,10,0xb4643f);}
  else{const rise=2.7,X=hx+1.0,yE=y0-rise*1.0/hx*.9,yR=y0+rise,z0=-hz-.8,z1=hz+1.5,sn=new THREE.Color(.74,.785,.85),bm=0x4a2c18,S=.40;for(const s of[-1,1]){const q=(a,b,c,d,k)=>s>0?e.quad(a,b,c,d,k):e.quad(b,a,d,c,k);q([s*X,yE,z1],[s*X,yE,z0],[0,yR,z0],[0,yR,z1],bm);q([0,yR-.12,z1],[0,yR-.12,z0],[s*X,yE-.14,z0],[s*X,yE-.14,z1],0x6a4526);q([s*(X-.22),yE+S,z1-.1],[s*(X-.22),yE+S,z0+.1],[0,yR+S+.05,z0+.1],[0,yR+S+.05,z1-.1],sn);q([s*(X+.02),yE+.02,z1],[s*(X+.02),yE+.02,z0],[s*(X-.22),yE+S,z0+.1],[s*(X-.22),yE+S,z1-.1],sn);
        for(const[z,k]of[[z1,1],[z0,-1]]){const a=[s*X,yE-.14,z],c=[0,yR-.12,z],h=[0,yR+.03,z],m=[s*X,yE+.04,z],zz=z-k*.1,i=[s*(X-.2),yE+S,zz],j=[0,yR+S+.05,zz];s*k>0?(e.quad(a,m,h,c,0x7a5230),e.quad(m,i,j,h,sn)):(e.quad(m,a,c,h,0x7a5230),e.quad(i,m,h,j,sn));}}
      for(const[z,s]of[[hz-.02,1],[-hz+.02,-1]]){const a=[-hx,H,z],b=[hx,H,z],c=[0,H+rise*.98,z];s>0?e.tri(a,b,c,0x80542f):e.tri(b,a,c,0x80542f);for(let k=0;k<9;k++){const y=H+.12+k*.27,w=hx*(1-(y-H)/rise)-.05;if(w>.3)e.box(-w,y-.012,z-.012,w,y+.012,z+.03*s+.012,0x4a2c18,true);}}
      for(const s of[-1,1]){e.box(s*(hx-.15)-.10,0,z1-.45,s*(hx-.15)+.10,yE+.35,z1-.25,bm,true);e.tube([s*(hx-.15),2.5,z1-.35],[s*(hx-1.1),3.35,z1-.35],.07,.07,5,bm);}e.box(-hx-.1,3.30,z1-.46,hx+.1,3.52,z1-.24,bm,true);
      e.box(-3.95,2,-4.75,-2.85,7.4,-3.75,0x8d8a82);pzStone(e,-3.95,-2.85,4,7.4,-3.73,1,r);e.box(-4.05,7.4,-4.85,-2.75,7.52,-3.65,0x6d6860,true);e.box(-4.0,7.52,-4.8,-2.8,7.68,-3.7,sn);
      for(let k=0;k<15;k++){const s=k%2?1:-1,x=s*(X-.02),z=lerp(z0,z1,(k+.5)/15);e.tube([x,yE-.1,z],[x,yE-.3-.25*((k*37)%7)/7,z],.022,.002,5,new THREE.Color(.80,.88,.95));}}
  /* paving out to the pavement, and the bay for the scooter, on the right of the door */
  e.box(-hx-.2,-.25,hz-.05,hx+.2,-.004,hz+1.15,v?0x9a968c:0xa89a86,true);
  const M=PZ_LOOK[v].mat||(PZ_LOOK[v].mat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x0c0c0c}),{key:'pizz'+v,color:'diffuseColor.rgb*=.90+.12*vn(vWP.xz*1.7+vWP.y*2.3)+.07*vn(vWP.xz*11.+vWP.y*13.);'}));
  const m=new THREE.Mesh(e.build(),M);m.castShadow=m.receiveShadow=true;g.add(m);
  /* awning over the big window */
  if(!v){const aw=new GB(),n=20,a0=-5.35,a1=1.05,c0=L.frame;for(let k=0;k<n;k++){const x0=lerp(a0,a1,k/n),x1=lerp(a0,a1,(k+1)/n),c=k%2?0xf3ead2:c0,z=hz+1.25;aw.quad([x0,2.52,z],[x1,2.52,z],[x1,3.02,hz],[x0,3.02,hz],c);aw.quad([x1,2.50,z],[x0,2.50,z],[x0,3.0,hz],[x1,3.0,hz],0x8a8478);for(const q of[1,-1]){const A=[x0,2.52,z],B=[x1,2.52,z],D=[x1-.02,2.34,z],E=[(x0+x1)/2,2.29,z],G=[x0+.02,2.34,z];q>0?(aw.quad(G,D,B,A,c),aw.tri(G,E,D,c)):(aw.quad(D,G,A,B,c),aw.tri(E,G,D,c));}}for(const x of[a0+.1,a1-.1])aw.tube([x,2.30,hz],[x,2.50,hz+1.2],.02,.02,5,0x3a3a3a);g.add(new THREE.Mesh(aw.build(),furnMat));}
  {const t=pzSign(K),mt=new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.3}),w=v?4.6:4.4;signMats.push(mt);const p=new THREE.Mesh(new THREE.BoxGeometry(w,w*.18,.08),[postMat,postMat,postMat,postMat,mt,postMat]);p.position.set(v?0:-2.15,v?H+.62:3.43,v?hz+.10:hz+.08);g.add(p);
    const d=canTex(256,256,(c,q)=>{c.clearRect(0,0,q,q);c.fillStyle=v?'#5a3218':'#1f4a3a';c.beginPath();c.arc(128,128,124,0,7);c.fill();c.strokeStyle='#e8b85a';c.lineWidth=8;c.beginPath();c.arc(128,128,112,0,7);c.stroke();pzFlameTex(c,128,128,84,'#e8622a','#ffd15a');}),dm=new THREE.MeshLambertMaterial({map:d,transparent:true,alphaTest:.4,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:d,emissiveIntensity:.4}),q=new THREE.Mesh(new THREE.CircleGeometry(.40,30),dm);signMats.push(dm);q.position.set(4.12,2.95,hz+.62);q.rotation.y=Math.PI/2;g.add(q);const b=new GB();b.tube([4.12,3.42,hz],[4.12,3.42,hz+1.1],.018,.018,6,0x1c1c1c);b.tube([4.12,3.34,hz+.62],[4.12,3.42,hz+.62],.01,.01,4,0x1c1c1c);
    /* lamps by the door, and a string of bulbs along the eaves */
    const lit=new GB();for(const x of[PZ_DOOR[0]-.35,PZ_DOOR[1]+.30]){b.tube([x,2.12,hz],[x,2.12,hz+.16],.014,.014,5,0x1c1c1c);b.tube([x,2.14,hz+.16],[x,2.24,hz+.16],.085,.02,10,0x1c1c1c);lit.geo(new THREE.SphereGeometry(.055,10,8),0xffd890,new THREE.Matrix4().setPosition(x,2.07,hz+.16));}
    if(!v)for(let k=0;k<=26;k++){const x=-6.3+k*.485,y=3.12-.10*Math.sin(((k*.5)%1)*Math.PI)-.02;if(x>1.4){lit.geo(new THREE.SphereGeometry(.032,8,6),k%2?0xffd890:0xffb070,new THREE.Matrix4().setPosition(x,y,hz+.12));}}
    g.add(new THREE.Mesh(b.build(),furnMat),new THREE.Mesh(lit.build(),new THREE.MeshBasicMaterial({vertexColors:true})));}
  /* seen from far off */
  const farW=new THREE.Group();g.add(farW);for(const[a,b,q0,q1]of PZ_WINS){const w=new THREE.Mesh(new THREE.PlaneGeometry(b-a,q1-q0),new THREE.MeshBasicMaterial({color:0xffd98a}));w.position.set((a+b)/2,(q0+q1)/2,hz-.16);farW.add(w);winMats.push(w.material);g.add(glassMesh(b-a,q1-q0,(a+b)/2,(q0+q1)/2,hz-.08,0));}
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(15,8),poolMat);m.rotation.x=-Math.PI/2;m.position.set(-.5,.06,hz+2.6);m.renderOrder=2;g.add(m);POOLS.add(m);}
  return farW;}
/* the shop's scooter, with a box on the back */
function pzScooter(K){const p=new GB(),c=K.nv?0x8a2436:0x2f6a55,cr=0xf0e6d0,T=(x,y,z,rx,ry,rz,col)=>p.geo(new THREE.SphereGeometry(1,14,10),(C,X,Y)=>C.set(col),new THREE.Matrix4().makeScale(rx,ry,rz).setPosition(x,y,z));
  for(const z of[-.62,.52]){p.geo(new THREE.TorusGeometry(.17,.055,8,20),0x1c1c1f,new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(0,.225,z));p.tube([-.05,.225,z],[.05,.225,z],.10,.10,12,0xc8ccd2,true);}
  p.box(-.15,.24,-.38,.15,.29,.22,0x3a3a3e,true);p.quad([-.20,.28,-.36],[.20,.28,-.36],[.17,.86,-.52],[-.17,.86,-.52],c);p.quad([.20,.28,-.38],[-.20,.28,-.38],[-.17,.86,-.54],[.17,.86,-.54],c);T(0,.40,-.62,.09,.10,.20,c);T(0,.42,.42,.19,.20,.34,c);p.box(-.10,.30,.10,.10,.60,.30,c,true);p.box(-.13,.60,.04,.13,.68,.62,0x3a2418,true);
  p.tube([0,.30,-.62],[0,.98,-.46],.03,.03,8,0xc8ccd2);p.tube([-.30,1.0,-.44],[.30,1.0,-.44],.016,.016,6,0x2a2a2c);T(0,.93,-.52,.10,.09,.09,c);p.tube([0,.93,-.60],[0,.93,-.62],.06,.06,14,0xfff4d0,true);for(const s of[-1,1]){p.tube([s*.24,1.0,-.44],[s*.31,1.14,-.42],.007,.007,4,0xc8ccd2);T(s*.32,1.17,-.42,.05,.035,.012,0xb8c4cc);}
  p.box(-.24,.70,.34,.24,1.12,.82,cr,true);p.box(-.245,.98,.335,.245,1.02,.825,c,true);for(const s of[-1,1])p.box(s*.241-.002,.78,.44,s*.241+.002,.94,.72,0xe8622a,true);p.box(-.12,.62,.86-.03,.12,.66,.86,0xc42a1e,true);return p.build();}
