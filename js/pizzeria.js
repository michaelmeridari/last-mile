/* ================= the pizzerias: Vesuvia's in Aldbury and Otti's Oven in Varnholt =================
   Two places, one kitchen. PZK[] has everything that's different about each: the cook, the menu, the walls, the plot.
   Each finds its own plot here, after everything else in the game has one, so nothing else moves for it.
   In this file, in order: the two places, their plots, the food, what you make and how it's judged, the buildings, the work,
   deliveries, customers, and the job itself (addJob, shift.js).

   A pizza is one small object, `it`, that both riders can change. Whoever touched it last sends it (as a string, pzPack) and the
   higher version wins, so nobody's in charge of the kitchen. How well it's cooked isn't sent as it goes: it's worked out from when it
   went in, which way round it is and where the fire is, and both riders do the same sum.
   Room: x right, z towards the door. The counter runs along the middle; you work behind it, facing the customers, with the oven at your back. */
const PZ_IX=6.17,PZ_IZ=5.17,PZ_HX=6.5,PZ_HZ=5.5,PZ_CH=3.4,PZ_TOP=.93,PZ_HEARTH=.88,PZ_OV=[-3.4,-4.15],PZ_FIRE=[-4.02,-4.32];
/* where things can be: A B the two places at the marble, 1 2 3 in the oven, C D the cutting boards, F G H the delivery shelf */
const PZ_BENCH={A:-5.2,B:-3.4,C:-1.95,D:-.98},PZ_SPOT={1:[-3.22,-3.49],2:[-2.98,-3.91],3:[-3.38,-4.01]},PZ_RACK={F:[.55,-4.93],G:[1.05,-4.93],H:[1.55,-4.93]};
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
  start:'"Apron on! Read the ticket, start with the dough. The fire does the rest."',
  end:['"Not bad. I\'d eat here."','"My feet hurt just watching you."','"You\'ve flour on your nose. Suits you."'],
  poor:['"We all have days. That was several of them."','"Well. Nobody was hurt. Badly."'],
  text:['Hello! Vee here, from Vesuvia\'s, the pizza place by the shopping centre. Maud says you\'re good with your hands.','I\'m two pairs short in the kitchen. Six minutes, wood fire, real customers, cash at the end. Bring your mate if you\'ve got one, there\'s room for two at the marble.','Or just come in and eat. I won\'t be offended.']},
 {id:'pizza-nv',nv:1,name:'Otti\'s Oven',cook:'Otti',place:'Varnholt',cheese:'Z',sauces:'tvq',tubs:'smtnurdifl',tint:0x8a5c36,
  easy:[['Plain Alm','t','Zr'],['The Abendrot','t','Zs'],['The Forester','v','Zm']],
  menu:[['The Abendrot','t','Zs'],['The Miner','v','Ztn'],['The Forester','v','Zmr'],['The Woodcutter','t','Zud'],['Two Goats','v','Zml'],['The Night Train','t','Zsmn'],['The Bobsleigh','t','Zsu'],['The Customs Officer','v','Ztsr'],['The Avalanche','q','fl'],['Granny\'s Sledge','q','fil']],
  hello:['"Shut the door. The mountain is outside, it can stay there."','"Boots are fine. Skis are not."','"I was a brakewoman in the bobsleigh. I do not rush, and I do not stop."','"The sweet one is a real pizza. I will not discuss it."'],
  start:'"So. Ticket, dough, sauce, fire. My mother did it in the dark, with one arm."',
  end:['"Acceptable. From me, this is singing."','"The oven likes you. I am still deciding."','"Good. Now drink something hot."'],
  poor:['"I have seen avalanches better organised."','"Tomorrow is also a day."'],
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
  const A=!K.nv&&ALD.at.pizza;if(A)K.s={x:A.x,z:A.z,ox:A.ox,oz:A.oz,y:A.y+.15,gap:A.gap,r:A.r};      /* Aldbury's is kept for it (js/am/aldcity.js) */
  if(!K.s)for(const c of cand){const s=ok(c);if(s){K.s=s;break;}}
  if(K.s){const s=K.s;addPad(s.x,s.z,8,s.y-.12);plotTake(s.x,s.z,10);YARDS.push({x:s.x+s.ox*(D2+s.gap/2),z:s.z+s.oz*(D2+s.gap/2),r:8});}}}

/* ---------- the food ---------- */
const PZ_FOODM=warmMat;   /* shift.js: lit by the room's own warm light, with a shine on anything wet */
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
function pzUnpack(s){const f=s.split('!'),h=f[0];if(f.length!==6||h.length!==28||!/^[a-z0-9]{3}$/.test(h.slice(0,3))||!/^[ABCDFGH123htx]$/.test(h[6]))return null;
  const it=pzNew(h.slice(0,3),d1(h,8));Object.assign(it,{v:d2(h,3),by:d1(h,5),pl:h[6],hold:d1(h,7),ro:d2(h,9)/1000,since:d2(h,11)/10,out:d2(h,13)/10,box:Math.min(2,d1(h,15))});
  for(let i=0;i<12;i++)it.r[i]=Math.max(.03,d1(h,16+i)/90*PZ_R);for(let i=0;i+1<f[1].length&&i<8;i+=2)it.holes.push([d1(f[1],i)/14,d1(f[1],i+1)>0]);
  if(PZ_SAUCE[f[2][0]]){it.sa=f[2][0];for(let i=1;i+1<f[2].length&&i<86;i+=2)it.sp.push([pzU(f[2],i),pzU(f[2],i+1)]);}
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
const _pzE=new Float32Array(PZ_NA*2);let _pzN=null;
/* direction, distance and a bit of noise for every cell of the little picture the dough starts as, worked out once */
function pzNoise(N){if(_pzN)return _pzN;const a=new Float32Array(N*N),r=new Float32Array(N*N),n=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*.44-.22,z=(j+.5)/N*.44-.22,m=j*N+i;a[m]=((Math.atan2(z,x)/6.28319)%1+1)%1;r[m]=Math.hypot(x,z);n[m]=vnoise(x*52+9,z*52)*.6+vnoise(x*130+5,z*130)*.4;}return _pzN={a,r,n};}
function pzPaint(it,V,ck){const g=V.c.getContext('2d'),N=80,av=pzMean(ck),R=pzAvg(it),sd=(it.id.charCodeAt(0)*7+it.id.charCodeAt(1)*13+it.id.charCodeAt(2))%97;
  /* the dough: coloured by how cooked that side is, more at the rim */
  if(!_pzid){const c=document.createElement('canvas');c.width=c.height=N;_pzid={c,g:c.getContext('2d')};_pzid.d=_pzid.g.createImageData(N,N);}
  const D=_pzid.d.data,nz=pzNoise(N),off=(sd*37)%(N*N);for(let a=0;a<PZ_NA*2;a++)_pzE[a]=pzEdge(it,a/(PZ_NA*2)*6.28319);for(let m=0;m<N*N;m++){const a=nz.a[m],e=nz.r[m]/_pzE[Math.floor(a*PZ_NA*2)%(PZ_NA*2)];if(e>1.12){D[m*4+3]=0;continue;}const q=a*8,k=Math.floor(q),c=lerp(ck[k%8],ck[(k+1)%8],q-k),n=nz.n[(m+off)%(N*N)],rim=smooth(.80,.93,e);
    pzBake(Math.max(0,c*(lerp(.62,1.10,rim)+(n-.5)*lerp(.25,.7,rim))),_pzc);const o=m*4,s=lerp(1,.88+.16*n,1-smooth(30,90,c));D[o]=255*Math.min(1,_pzc.r*s);D[o+1]=255*Math.min(1,_pzc.g*s);D[o+2]=255*Math.min(1,_pzc.b*s);D[o+3]=255;}
  _pzid.g.putImageData(_pzid.d,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,PZ_PX,PZ_PX);g.imageSmoothingEnabled=true;g.drawImage(_pzid.c,0,0,PZ_PX,PZ_PX);
  const X=v=>PZ_PX/2+v*PZ_SC;
  /* leopard spots along the crust once it's getting there */
  for(let i=0;i<70;i++){const a=pzHash(i,sd)*6.283,c=ck[Math.floor(a/6.28319*8)%8],o=smooth(62,125,c)*(.35+.65*pzHash(i,3));if(o<.05)continue;const R1=pzEdge(it,a)*(.885+.10*pzHash(i,5));g.fillStyle='rgba(52,24,10,'+(o*.62).toFixed(2)+')';g.beginPath();g.ellipse(X(Math.cos(a)*R1),X(Math.sin(a)*R1),2+pzHash(i,7)*6.5,1.5+pzHash(i,8)*4,a,0,7);g.fill();}
  if(av<20)for(let i=0;i<60;i++){const a=pzHash(i,sd+1)*6.283,q=Math.sqrt(pzHash(i,9))*R;g.fillStyle='rgba(255,253,246,'+(.12+.25*pzHash(i,4)).toFixed(2)+')';g.beginPath();g.arc(X(Math.cos(a)*q),X(Math.sin(a)*q),3+pzHash(i,2)*9,0,7);g.fill();}
  /* sauce: every place the ladle went */
  if(it.sp.length){const[,c0,c1_]=PZ_SAUCE[it.sa],dk=smooth(60,170,av),B=.0285*PZ_SC,pale='wv'.includes(it.sa),all=(R1,f)=>{g.fillStyle=f;for(const[x,z]of it.sp){g.beginPath();g.arc(X(x),X(z),R1,0,7);g.fill();}};all(B*1.05,c1_);all(B*.94,c0);
    /* the track of the ladle, going round */
    for(const[w,o,c]of[[15,0,pale?'rgba(196,172,122,.20)':'rgba(70,6,2,.16)'],[6,-5,pale?'rgba(255,253,244,.55)':'rgba(255,150,96,.20)']]){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();it.sp.forEach(([x,z],i)=>{const q=it.sp[i-1];g[q&&Math.hypot(q[0]-x,q[1]-z)<.06?'lineTo':'moveTo'](X(x)+o,X(z)+o);});g.stroke();}
    for(let i=0;i<it.sp.length;i++){const[x,z]=it.sp[i];for(let q=0;q<5;q++){const a=pzHash(i,q)*6.28,d=pzHash(i,q+9)*B*.8;g.fillStyle=it.sa==='t'?q>2?'rgba(110,16,6,.40)':'rgba(70,90,30,.55)':it.sa==='e'?'rgba(214,224,150,.6)':it.sa==='q'?'rgba(150,50,90,.5)':'rgba(120,130,70,.4)';g.fillRect(X(x)+Math.cos(a)*d,X(z)+Math.sin(a)*d,2.6,2);}}
    if(dk>.02){g.globalCompositeOperation='source-atop';g.fillStyle=(pale?'rgba(196,140,62,':'rgba(40,16,6,')+(dk*(pale?.34:.55)).toFixed(2)+')';g.beginPath();for(const[x,z]of it.sp){g.moveTo(X(x)+B*.9,X(z));g.arc(X(x),X(z),B*.9,0,7);}g.fill();g.globalCompositeOperation='source-over';}}
  /* cheese that has melted runs together, blisters and browns */
  const melt=smooth(24,58,av);if(melt>.02){const Ch=it.tp.filter(p=>p[0]==='z'||p[0]==='Z');for(const pass of[0,1,2])for(const[t,x,z]of Ch){const c=ck[Math.floor((((Math.atan2(z,x)/6.28319)%1)+1)%1*8)%8],br=smooth(88,150,c),B=(.020+.013*melt)*PZ_SC;pzBake(lerp(26,118,br),_pzc);const y=t==='Z'?.90:1,f=(q,al)=>'rgba('+[_pzc.r*q*255,_pzc.g*q*(t==='Z'?.94:1)*255,_pzc.b*q*(t==='Z'?.70:1.02)*255].map(v=>Math.round(Math.min(255,v))).join()+','+al.toFixed(2)+')';
      for(let q=0;q<4;q++){const a=pzHash(x*999,q+z*777)*6.28,d=q?B*.55:0,px=X(x)+Math.cos(a)*d,pz=X(z)+Math.sin(a)*d,b=B*(q?.62:.9);if(pass<2){g.fillStyle=pass?f(1,melt):f(.78*y,melt*.8);g.beginPath();g.arc(px,pz,pass?b:b*1.09,0,7);g.fill();}else{const s=g.createRadialGradient(px-b*.25,pz-b*.25,0,px,pz,b*.8);s.addColorStop(0,'rgba(255,252,236,'+(.30*melt).toFixed(2)+')');s.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=s;g.beginPath();g.arc(px,pz,b*.8,0,7);g.fill();}}
      if(pass>1&&br>.05)for(let q=0;q<4;q++){const a=pzHash(x*333,q)*6.28,d=pzHash(z*333,q)*B*.8;g.fillStyle='rgba(120,58,16,'+(br*.55).toFixed(2)+')';g.beginPath();g.ellipse(X(x)+Math.cos(a)*d,X(z)+Math.sin(a)*d,2+pzHash(q,x)*5,2+pzHash(q,z)*3.4,a,0,7);g.fill();}}}
  /* oil and shadow under the toppings */
  for(const p of it.tp)pzShade(g,p);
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
  {const N=G.attributes.normal;for(let j=0;j<n;j++){const q=PZ_NA*n+j,x=N.getX(j)+N.getX(q),y=N.getY(j)+N.getY(q),z=N.getZ(j)+N.getZ(q),l=Math.hypot(x,y,z)||1;N.setXYZ(j,x/l,y/l,z/l);N.setXYZ(q,x/l,y/l,z/l);}}V.h=h0;V.sh.scale.setScalar(R*2.9);}
function pzTops(it,V,ck,eat){const p=new GB(),av=pzMean(ck),melted=av>40;it.tp.forEach(([t,x,z],i)=>{const ch=t==='z'||t==='Z',a=((Math.atan2(z,x)/6.28319)%1+1)%1;if(ch&&melted||eat&&a<eat)return;const e=pzEdge(it,a*6.28319),d=Math.hypot(x,z)/e;if(d>1.0)return;
    /* anything the cheese went on top of sits down into it */
    const under=!ch&&it.tp.some((q,j)=>j>i&&(q[0]==='z'||q[0]==='Z')&&Math.hypot(q[1]-x,q[2]-z)<.026);pzPiece(p,t,x,V.h+(d>.84?.005:0)+(under&&melted?-.0042:0)+(ch?.0008:0),z,pzHash(Math.round(x*400),Math.round(z*400)+7)*6.283,ck[Math.floor(a*8)%8]/95,pzHash(Math.round(z*400),Math.round(x*400)+3));});   /* turned by where it lies, not by its place in the list: that changes when one comes off, and they'd all swing round */
  V.tops.geometry.dispose();V.tops.geometry=p.build();V.tops.geometry.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(p.k*2),2));V.tops.visible=p.k>0;}
const PZ_SHG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),PZ_SHM=new THREE.MeshBasicMaterial({map:poolT,color:0x000000,transparent:true,opacity:.55,depthWrite:false});
const _pzFree=[];   /* pictures to use again */
function pzView(){const q=_pzFree.pop(),c=q?q.c:pzCanvas(),t=q?q.t:new THREE.CanvasTexture(c);t.anisotropy=4;const V={c,t,g:new THREE.Group(),h:.01,key:''};V.mat=PZ_FOODM({map:t,gl:.62});V.base=new THREE.Mesh(new THREE.BufferGeometry(),V.mat);V.tops=new THREE.Mesh(new THREE.BufferGeometry(),pzTopMat());V.base.frustumCulled=V.tops.frustumCulled=false;V.p=new THREE.Group();V.sh=new THREE.Mesh(PZ_SHG,PZ_SHM);V.sh.position.y=.0012;V.sh.renderOrder=1;V.p.add(V.base,V.tops,V.sh);V.g.add(V.p);return V;}
function pzDrop(V){if(V.g.parent)V.g.parent.remove(V.g);V.base.geometry.dispose();V.tops.geometry.dispose();V.mat.dispose();_pzFree.push({c:V.c,t:V.t});}
/* redraw whatever has changed, and nothing else */
let _pzB=0;   /* one pizza a frame gets repainted for having cooked a bit more; anything you're doing to it shows straight away */
function pzDraw(it,V,ck,eat){const st=Math.round(pzMean(ck)/5)+','+Math.round((ck[0]-ck[4])/16)+','+Math.round((ck[2]-ck[6])/16),Q=V.q||{},rs=pzSum(it.r),hs=it.holes.length*4+it.holes.filter(h=>h[1]).length,rev=it.rev||0,n=it.tp.length,sp=it.sp.length,shape=Q.rs!==rs||Q.hs!==hs||Q.eat!==eat,cooked=Q.st!==st;
  if(!shape&&!cooked&&Q.n===n&&Q.sp===sp&&Q.sa===it.sa&&Q.cut===it.cuts.length&&Q.rev===rev)return;
  const only=cooked&&!shape&&Q.n===n&&Q.sp===sp&&Q.rev===rev&&Q.cut===it.cuts.length;if(only){if(_pzB===FX.time.value)return;_pzB=FX.time.value;}
  if(shape||cooked)pzShape(it,V,ck,eat);if(shape||cooked||Q.n!==n||Q.rev!==rev)pzTops(it,V,ck,eat);
  /* another topping on raw dough needs only its own shadow painting */
  if(Q.n<n&&!shape&&!cooked&&Q.sp===sp&&Q.rev===rev&&Q.cut===it.cuts.length&&pzMean(ck)<20){if(it.tp.slice(Q.n).some(p=>p[0]!=='z'&&p[0]!=='Z')){const g=V.c.getContext('2d');for(const p of it.tp.slice(Q.n))pzShade(g,p);V.t.needsUpdate=true;}}
  else pzPaint(it,V,ck);
  V.q={rs,hs,eat,st,n,sp,sa:it.sa,cut:it.cuts.length,rev};}
const pzSum=r=>{let a=0;for(let i=0;i<12;i++)a+=r[i]*(i+1.37);return Math.round(a*2e4);};
const pzShade=(g,[t,x,z])=>{if(t==='z'||t==='Z')return;g.fillStyle='rgba(60,20,6,.20)';g.beginPath();g.arc(PZ_PX/2+x*PZ_SC+2,PZ_PX/2+z*PZ_SC+2,t==='p'||t==='t'?26:19,0,7);g.fill();};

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
  e.box(PZ_DOOR[0]-.10,0,hz-.24,PZ_DOOR[0]+.01,PZ_DOOR[2]+.09,hz+.07,frame,true);e.box(PZ_DOOR[1]-.01,0,hz-.24,PZ_DOOR[1]+.10,PZ_DOOR[2]+.09,hz+.07,frame,true);e.box(PZ_DOOR[0],PZ_DOOR[2]-.01,hz-.24,PZ_DOOR[1],PZ_DOOR[2]+.09,hz+.07,frame,true);
  /* a flower box, or logs for the oven under the window */
  if(!v){e.box(-4.9,.42,hz+.04,.6,.66,hz+.30,0x6a4327,true);for(let k=0;k<74;k++){const x=-4.8+r()*5.3,z=hz+.08+r()*.18,h=.10+r()*.13;e.tri([x-.06,.64,z],[x+.06,.64,z],[x+(r()-.5)*.08,.66+h,z],0x5a7a34);e.tri([x+.06,.64,z],[x-.06,.64,z],[x+(r()-.5)*.08,.66+h,z],0x46642a);if(k%2)e.cbox(x,.67+h,z,.055,.05,.055,[0xd8402c,0xe8622a,0xf0c23a][k%3],true);}}
  else{e.box(-4.9,0,hz+.05,.4,.06,hz+.44,0x4a3018,true);for(let j=0;j<4;j++)for(let k=0;k<26;k++){const q=((j*31+k*17)%11)/11;e.tube([-4.8+k*.20+(j%2)*.1,.15+j*.16,hz+.07],[-4.8+k*.20+(j%2)*.1,.15+j*.16,hz+.40+q*.05],.085,.08,7,new THREE.Color(q>.5?0x7a5230:0x94683c),true);}}
  /* roof */
  const y0=H-.02,ov=.55;if(!v){const rise=1.75,yr=y0+rise,ze=hz+ov,xe=hx+ov,xr=hx-3.2,n=13,cs=[0xb8593a,0xa84e32,0xc46644,0xae5438];for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n,y=q=>y0+rise*q,Z=q=>ze*(1-q),X=q=>lerp(xe,xr,q),d=.05;for(const s of[-1,1]){const m=22,x0=q=>-X(q);for(let i=0;i<m;i++){const u=i/m,w=(i+1)/m,c=cs[(i*7+k*3+(s>0?0:2))%4],P_=(q,t,h)=>[lerp(-X(q),X(q),t),y(q)+h,s*Z(q)];s>0?e.quad(P_(a,u,d),P_(a,w,d),P_(b,w,.0),P_(b,u,.0),c):e.quad(P_(a,w,d),P_(a,u,d),P_(b,u,.0),P_(b,w,.0),c);}
        const R=(q,t,h)=>[s*X(q),y(q)+h,lerp(-Z(q),Z(q),t)];for(let i=0;i<18;i++){const u=i/18,w=(i+1)/18,c=cs[(i*5+k*3+1)%4];s>0?e.quad(R(a,w,d),R(a,u,d),R(b,u,0),R(b,w,0),c):e.quad(R(a,u,d),R(a,w,d),R(b,w,0),R(b,u,0),c);}}}
      e.quad([-xe,y0-.02,-ze],[xe,y0-.02,-ze],[xe,y0-.02,ze],[-xe,y0-.02,ze],0x6a4a30);for(const s of[-1,1]){e.box(-xe,y0-.13,s*ze-.04,xe,y0+.05,s*ze+.04,0x5a3a24,true);e.box(s*xe-.04,y0-.13,-ze,s*xe+.04,y0+.05,ze,0x5a3a24,true);}e.tube([-xr,yr+.02,0],[xr,yr+.02,0],.10,.10,8,0xa04a30,true);
      e.box(-3.75,3.5,-4.65,-3.05,6.35,-3.95,0xa85a3c);e.box(-3.83,6.35,-4.73,-2.97,6.47,-3.87,0x8a8378,true);for(const x of[-3.55,-3.25])e.tube([x,6.45,-4.3],[x,6.75,-4.3],.10,.085,10,0xb4643f);}
  else{const rise=2.7,X=hx+1.0,yE=y0-rise*1.0/hx*.9,yR=y0+rise,z0=-hz-.8,z1=hz+1.5,sn=new THREE.Color(.74,.785,.85),bm=0x4a2c18,S=.40;for(const s of[-1,1]){const q=(a,b,c,d,k)=>s>0?e.quad(a,b,c,d,k):e.quad(b,a,d,c,k);q([s*X,yE,z1],[s*X,yE,z0],[0,yR,z0],[0,yR,z1],bm);q([0,yR-.12,z1],[0,yR-.12,z0],[s*X,yE-.14,z0],[s*X,yE-.14,z1],0x6a4526);q([s*(X-.22),yE+S,z1-.1],[s*(X-.22),yE+S,z0+.1],[0,yR+S+.05,z0+.1],[0,yR+S+.05,z1-.1],sn);q([s*(X+.02),yE+.02,z1],[s*(X+.02),yE+.02,z0],[s*(X-.22),yE+S,z0+.1],[s*(X-.22),yE+S,z1-.1],sn);
        for(const[z,k]of[[z1,1],[z0,-1]]){const a=[s*X,yE-.14,z],c=[0,yR-.12,z],h=[0,yR+.03,z],m=[s*X,yE+.04,z],zz=z-k*.1,i=[s*(X-.2),yE+S,zz],j=[0,yR+S+.05,zz];s*k>0?(e.quad(a,m,h,c,0x7a5230),e.quad(m,i,j,h,sn)):(e.quad(m,a,c,h,0x7a5230),e.quad(i,m,h,j,sn));}}
      for(const[z,s]of[[hz-.02,1],[-hz+.02,-1]]){const a=[-hx,H,z],b=[hx,H,z],c=[0,H+rise*.98,z];s>0?e.tri(a,b,c,0x80542f):e.tri(b,a,c,0x80542f);for(let k=0;k<9;k++){const y=H+.12+k*.27,w=hx*(1-(y-H)/rise)-.05;if(w>.3)e.box(-w,y-.012,z-.012,w,y+.012,z+.03*s+.012,0x4a2c18,true);}}
      for(const s of[-1,1]){e.box(s*(hx-.15)-.10,0,z1-.45,s*(hx-.15)+.10,yE+.35,z1-.25,bm,true);e.tube([s*(hx-.15),2.5,z1-.35],[s*(hx-1.1),3.35,z1-.35],.07,.07,5,bm);}e.box(-hx-.1,3.30,z1-.46,hx+.1,3.52,z1-.24,bm,true);
      e.box(-3.95,3.5,-4.75,-2.85,7.4,-3.75,0x8d8a82);pzStone(e,-3.95,-2.85,4,7.4,-3.73,1,r);e.box(-4.05,7.4,-4.85,-2.75,7.52,-3.65,0x6d6860,true);e.box(-4.0,7.52,-4.8,-2.8,7.68,-3.7,sn);
      for(let k=0;k<15;k++){const s=k%2?1:-1,x=s*(X-.02),z=lerp(z0,z1,(k+.5)/15);e.tube([x,yE-.1,z],[x,yE-.3-.25*((k*37)%7)/7,z],.022,.002,5,new THREE.Color(.80,.88,.95));}}
  /* paving out to the pavement, and the bay for the scooter, on the right of the door */
  e.box(-hx-.2,-.25,hz-.05,hx+.2,-.004,hz+1.15,v?0x9a968c:0xa89a86,true);
  const M=PZ_LOOK[v].mat||(PZ_LOOK[v].mat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x0c0c0c}),{photo:'auto',key:'pizz'+v,thaw:true,color:'diffuseColor.rgb*=.90+.12*vn(vWP.xz*1.7+vWP.y*2.3)+.07*vn(vWP.xz*11.+vWP.y*13.);'}));
  const m=new THREE.Mesh(e.build(),M);m.castShadow=m.receiveShadow=true;g.add(m);
  /* awning over the big window */
  if(!v){const aw=new GB(),n=20,a0=-5.35,a1=1.05,c0=L.frame;for(let k=0;k<n;k++){const x0=lerp(a0,a1,k/n),x1=lerp(a0,a1,(k+1)/n),c=k%2?0xf3ead2:c0,z=hz+1.25;aw.quad([x0,2.52,z],[x1,2.52,z],[x1,2.92,hz],[x0,2.92,hz],c);aw.quad([x1,2.50,z],[x0,2.50,z],[x0,2.90,hz],[x1,2.90,hz],0x8a8478);for(const q of[1,-1]){const A=[x0,2.52,z],B=[x1,2.52,z],D=[x1-.02,2.34,z],E=[(x0+x1)/2,2.29,z],G=[x0+.02,2.34,z];q>0?(aw.quad(G,D,B,A,c),aw.tri(G,E,D,c)):(aw.quad(D,G,A,B,c),aw.tri(E,G,D,c));}}for(const x of[a0+.1,a1-.1])aw.tube([x,2.30,hz],[x,2.50,hz+1.2],.02,.02,5,0x3a3a3a);g.add(new THREE.Mesh(aw.build(),furnMat));}
  {const t=pzSign(K),mt=new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.3}),w=v?4.6:4.4;signMats.push(mt);const p=new THREE.Mesh(new THREE.BoxGeometry(w,w*.18,.08),[postMat,postMat,postMat,postMat,mt,postMat]);p.position.set(v?0:-2.15,v?H+.62:3.43,v?hz+.10:hz+.08);g.add(p);
    const d=canTex(256,256,(c,q)=>{c.clearRect(0,0,q,q);c.fillStyle=v?'#5a3218':'#1f4a3a';c.beginPath();c.arc(128,128,124,0,7);c.fill();c.strokeStyle='#e8b85a';c.lineWidth=8;c.beginPath();c.arc(128,128,112,0,7);c.stroke();pzFlameTex(c,128,128,84,'#e8622a','#ffd15a');}),dm=new THREE.MeshLambertMaterial({map:d,transparent:true,alphaTest:.4,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:d,emissiveIntensity:.4}),q=new THREE.Mesh(new THREE.CircleGeometry(.40,30),dm);signMats.push(dm);q.position.set(4.12,2.95,hz+.62);q.rotation.y=Math.PI/2;g.add(q);const b=new GB();b.tube([4.12,3.42,hz],[4.12,3.42,hz+1.1],.018,.018,6,0x1c1c1c);b.tube([4.12,3.34,hz+.62],[4.12,3.42,hz+.62],.01,.01,4,0x1c1c1c);
    /* lamps by the door, and a string of bulbs along the eaves */
    const lit=new GB();for(const x of[PZ_DOOR[0]-.35,PZ_DOOR[1]+.30]){b.tube([x,2.12,hz],[x,2.12,hz+.16],.014,.014,5,0x1c1c1c);b.tube([x,2.14,hz+.16],[x,2.24,hz+.16],.085,.02,10,0x1c1c1c);lit.geo(new THREE.SphereGeometry(.055,10,8),0xffd890,new THREE.Matrix4().setPosition(x,2.07,hz+.16));}
    if(!v)for(let k=0;k<=26;k++){const x=-6.3+k*.485,y=3.12-.10*Math.sin(((k*.5)%1)*Math.PI)-.02;if(x>1.4){const z=hz+.12;if(k<26)b.tube([x,y+.03,z],[x+.485,3.13-.10*Math.sin((((k+1)*.5)%1)*Math.PI),z],.008,.008,4,0x1c1c1c);if(!(k%2))b.tube([x,y+.03,hz],[x,y+.03,z],.012,.012,4,0x1c1c1c);lit.geo(new THREE.SphereGeometry(.032,8,6),k%2?0xffd890:0xffb070,new THREE.Matrix4().setPosition(x,y,hz+.12));}}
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
/* ---- inside ---- */
/* where the pots, tubs and tools are at each place on the marble: [what, u, w, radius] with u to your right and w away from you */
const pzTubs=K=>[...K.tubs].map((t,i)=>[t,-.42+(i%5)*.21,i<5?.665:.835]);
const PZ_POTS=[[.63,.27],[.63,.475],[.63,.68]],PZ_CHB=[-.63,.555],PZ_DGH=[-.63,.215],PZ_SCRAP=[.60,.055];
const pzB=(k,u,w)=>[PZ_BENCH[k]-u,-1.35+w];
const pzMarble=()=>canTex(1024,128,(g,w,h)=>{g.fillStyle='#e9e6e0';g.fillRect(0,0,w,h);const r=mulberry(12);for(let k=0;k<46;k++){g.strokeStyle='rgba(120,124,134,'+(.05+r()*.16)+')';g.lineWidth=.6+r()*2.6;let x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);for(let q=0;q<7;q++){x+=(r()-.3)*60;y+=(r()-.5)*36;g.lineTo(x,y);}g.stroke();}});
/* a box in three.js with corners that carry the colour pzTopMat wants */
const pzGeo=f=>{const p=new GB();f(p);const g=p.build();g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(p.k*2),2));return g;};
function pzOven(b,g,K){const[x0,z0]=PZ_OV,L=PZ_LOOK[K.nv],Y=PZ_HEARTH,R=1.08,r=mulberry(5+K.nv),bc=()=>L.brick[Math.floor(r()*4)];
  /* the base: bricks round an arch full of logs */
  b.st(0);b.box(-4.7,0,-5.2,-2.1,Y-.10,-3.12,L.mortar);const row=(xa,xb,y,z)=>{for(let x=xa;x<xb-.02;){const w=Math.min(.24,xb-x);b.box(x+.008,y+.008,z-.02,x+w-.008,y+.078,z+.014,bc());x+=w;}};
  for(let k=0;k<9;k++){const y=.01+k*.086,o=(k%2)*.12;const h=y<.52?.52*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,y-.18)/.40,2))):0;if(h>.05){row(-4.7+(o?.12:0),x0-h,y,-3.11);row(x0+h,-2.1,y,-3.11);}else row(-4.7+(o?.12:0),-2.1,y,-3.11);}
  b.box(x0-.53,.02,-3.125,x0+.53,.60,-3.119,0x17100c);b.st(7);for(let j=0;j<4;j++)for(let k=0;k<6-j;k++)b.tube([x0-.40+k*.16+j*.08,.10+j*.125,-3.60],[x0-.40+k*.16+j*.08,.10+j*.125,-3.085-r()*.03],.068,.066,8,r()<.5?0x8a6040:0x6e4a2e,true);
  b.st(0);for(const s of[-1,1])for(let k=0;k<9;k++)b.box(s>0?-2.12:-4.72,.01+k*.086,-5.2,s>0?-2.08:-4.68,.085+k*.086-.01,-3.12,bc(),true);
  b.st(5);b.box(-4.78,Y-.10,-5.2,-2.02,Y,-2.98,K.nv?0x7d7a72:0x6a625a,true);
  /* the dome: courses of brick, each a little proud of the mortar */
  b.st(0);const P_=(la,lo,R_)=>[x0+Math.cos(la)*Math.sin(lo)*R_,Y+Math.sin(la)*R_*.94,z0+Math.cos(la)*Math.cos(lo)*R_],inMouth=(la,lo,k)=>Math.abs(Math.sin(lo)*Math.cos(la)*R)<(k||.52)&&Math.sin(la)*R*.94<(k||.52)+(k?.06:0)&&Math.cos(lo)>0;
  const nl=12;for(let j=0;j<nl;j++){const l0=j/nl*1.5,l1=(j+1)/nl*1.5,m=Math.max(7,Math.round(30*Math.cos((l0+l1)/2)));for(let i=0;i<m;i++){const a=(i+(j%2)*.5)/m*6.2832,c=(i+1+(j%2)*.5)/m*6.2832,mid=(a+c)/2;if(inMouth((l0+l1)/2,mid>Math.PI?mid-6.2832:mid,.60)){if(Math.sin((l0+l1)/2)*R>.50)b.quad(P_(l0,a,R-.02),P_(l0,c,R-.02),P_(l1,c,R-.02),P_(l1,a,R-.02),L.mortar);continue;}b.quad(P_(l0,a,R-.02),P_(l0,c,R-.02),P_(l1,c,R-.02),P_(l1,a,R-.02),L.mortar);const g1=.012,q=[P_(l0+g1,a+g1/Math.cos(l0),R),P_(l0+g1,c-g1/Math.cos(l0),R),P_(l1-g1,c-g1/Math.cos(l1),R),P_(l1-g1,a+g1/Math.cos(l1),R)];b.quad(...q,bc());}}
  /* the mouth: a ring of wedges round a short tunnel, a slate sill, a brass-topped hood into the flue */
  const mw=.50,mh=.26,ar=q=>[x0+Math.cos(q)*mw,Y+mh+Math.sin(q)*.27],ar2=q=>[x0+Math.cos(q)*(mw+.17),Y+mh+Math.sin(q)*.45],zf=-2.99;for(let k=0;k<15;k++){const q0=k/15*Math.PI,q1=(k+1)/15*Math.PI,g1=.02,a=ar(q0+g1),c=ar(q1-g1),d=ar2(q1-g1*.7),e=ar2(q0+g1*.7),C=bc();b.quad([a[0],a[1],zf],[e[0],e[1],zf],[d[0],d[1],zf],[c[0],c[1],zf],C);b.quad([ar2(q0)[0],ar2(q0)[1],zf-.02],[ar2(q0)[0],ar2(q0)[1],-3.80],[ar2(q1)[0],ar2(q1)[1],-3.80],[ar2(q1)[0],ar2(q1)[1],zf-.02],L.mortar);}
  for(const s of[-1,1]){for(let k=0;k<3;k++)b.box(x0+s*(mw+.085)-.085,Y+k*.087+.004,-3.42,x0+s*(mw+.085)+.085,Y+k*.087+.083,zf,bc());}
  for(const s of[-1,1])b.box(x0+s*(mw+.135)-.035,Y,-3.80,x0+s*(mw+.135)+.035,Y+mh+.02,-3.42,L.mortar);
  {const q=[];for(let k=0;k<=15;k++)q.push([ar(k/15*Math.PI),ar2(k/15*Math.PI)]);for(let k=0;k<15;k++)b.quad([q[k][0][0],q[k][0][1],zf-.015],[q[k][1][0],q[k][1][1],zf-.015],[q[k+1][1][0],q[k+1][1][1],zf-.015],[q[k+1][0][0],q[k+1][0][1],zf-.015],L.mortar);}
  b.st(9);b.box(x0-.30,Y+.70,-3.42,x0+.30,PZ_CH,-3.10,0x2a2826);b.box(x0-.33,Y+.68,-3.45,x0+.33,Y+.74,-3.07,0xb08a4a,true);b.tube([x0,Y+.95,z0],[x0,PZ_CH,z0],.17,.17,14,0x2a2826);
  b.shade(x0,-3.3,3.2,2.4,.5);b.solids.push([-4.78,-2.02,-5.2,-3.02]);
  /* what you see through the mouth: baked by the fire, brighter near it */
  const q=new GB(),gl=(C,x,y,z)=>{const d=Math.hypot(x-PZ_FIRE[0],(y-Y-.12)*1.2,z-PZ_FIRE[1]),n=.82+.36*vnoise(x*9+y*7,z*9);const h=clamp(1.25/(1+d*d*6.5)+.07,0,1)*n;C.setRGB(Math.min(1,h*1.35+.05),h*.66+.022,h*.27+.012);},P0=new THREE.Color();
  const V3=(p)=>{gl(P0,...p);return P0.clone();},face=(a,c,d,e)=>{const k=q.k;for(const p of[a,c,d,e])q.v(p[0],p[1],p[2],0,1,0,V3(p));q.i.push(k,k+1,k+2,k,k+2,k+3);};
  for(let j=0;j<16;j++)for(let i=0;i<64;i++){const l0=j/16*1.571,l1=(j+1)/16*1.571,a=i/64*6.2832,c=(i+1)/64*6.2832,m=(a+c)/2;if(inMouth((l0+l1)/2,m>Math.PI?m-6.2832:m))continue;face(P_(l0,c,R-.10),P_(l0,a,R-.10),P_(l1,a,R-.10),P_(l1,c,R-.10));}
  for(let i=0;i<14;i++)for(let j=0;j<16;j++){const X=x0-.98+i*.14,Z=-5.13+j*.14;if(Z>-3.04||!(Math.abs(X+.07-x0)<.46&&Z>z0)&&Math.hypot(Math.abs(X+.07-x0)+.07,Math.abs(Z+.07-z0)+.07)>1.05)continue;const t=.006;face([X+t,Y+.004,Z+.14-t],[X+.14-t,Y+.004,Z+.14-t],[X+.14-t,Y+.004,Z+t],[X+t,Y+.004,Z+t]);}
  for(let k=0;k<15;k++){const a=ar(k/15*Math.PI),c=ar((k+1)/15*Math.PI);const g1=q=>[q[0]-(q[0]-x0)*.012,q[1]-.006];const A=g1(a),B=g1(c);face([A[0],A[1],zf+.004],[A[0],A[1],-3.42],[B[0],B[1],-3.42],[B[0],B[1],zf+.004]);}for(const s of[-1,1])face([x0+s*(mw-.006),Y,zf+.004],[x0+s*(mw-.006),Y,-3.42],[x0+s*(mw-.006),Y+mh,-3.42],[x0+s*(mw-.006),Y+mh,zf+.004]);for(const s of[-1,1])face([x0+s*(mw+.094),Y,-3.42],[x0+s*(mw+.094),Y,-3.81],[x0+s*(mw+.094),Y+mh+.03,-3.81],[x0+s*(mw+.094),Y+mh+.03,-3.42]);
  K.glow=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});g.add(new THREE.Mesh(q.build(),K.glow));
  /* the fire: logs, embers and flames that lick */
  const f=new GB(),[fx,fz]=PZ_FIRE,lg=(a,c,rd)=>f.geo(new THREE.CylinderGeometry(rd,rd,Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]),9,4),(C,x,y,z)=>{const n=vnoise(x*40,y*40+z*30);C.setRGB(.10+n*n*1.0,.045+n*n*.30,.03+n*n*.05);},new THREE.Matrix4().compose(new THREE.Vector3((a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]).normalize()),new THREE.Vector3(1,1,1)));
  lg([fx-.22,Y+.06,fz+.16],[fx+.16,Y+.07,fz-.20],.055);lg([fx-.16,Y+.06,fz-.20],[fx+.12,Y+.07,fz+.20],.05);lg([fx-.24,Y+.16,fz],[fx+.18,Y+.18,fz+.02],.05);lg([fx-.02,Y+.10,fz-.24],[fx+.02,Y+.25,fz+.14],.042);
  for(let k=0;k<90;k++){const a=r()*6.28,d=Math.sqrt(r())*.34,n=r();f.cbox(fx+Math.cos(a)*d,Y+.015+r()*.02,fz+Math.sin(a)*d,.03+n*.02,.026,.03,new THREE.Color(.5+n*.5,.12+n*n*.38,.03),true);}
  g.add(new THREE.Mesh(f.build(),K.glow));
  fireAt(g,fx+.02,Y+.045,fz+.05,.44,.66,.64,{glow:.35,noEmbers:true,floor:Y+.012});}
function*pzInside(K,g){const v=K.nv,L=PZ_LOOK[v],b=new Room(),rn=mulberry(91+v),ix=PZ_IX,iz=PZ_IZ,CH=PZ_CH,dh=1.12;
  /* floor: checked tiles, or boards */
  if(v){b.st(1);b.quad([-ix,.03,iz],[ix,.03,iz],[ix,.03,-iz],[-ix,.03,-iz],0x94683f);b.st(2);b.box(-ix,.031,-iz,1.9,.036,-1.35,0x8a867c,true);}else{b.st(0);for(let i=0;i<26;i++)for(let j=0;j<22;j++){const s=12.4/26,q=10.4/22,x=-ix+i*s,z=-iz+j*q,k=(i+j)%2,c=new THREE.Color(L.chk[k]).multiplyScalar(.90+.16*rn());b.quad([x,.03,z+q],[x+s,.03,z+q],[x+s,.03,z],[x,.03,z],c);}}
  b.st(v?4:5);b.quad([-ix,CH,-iz],[ix,CH,-iz],[ix,CH,iz],[-ix,CH,iz],L.ceil);
  /* walls: tiles behind the kitchen, plaster and panelling round the tables */
  const wall=(a,c,kit)=>{const Q=(y0,y1,s,k)=>{b.st(s);b.quad([a[0],y0,a[1]],[c[0],y0,c[1]],[c[0],y1,c[1]],[a[0],y1,a[1]],k);};if(kit){Q(0,1.95,8,v?0xb9beba:0xd2d4c0);b.st(8);Q(1.95,2.06,8,L.tile);Q(2.06,CH,5,_gc.set(L.wall).multiplyScalar(.86).clone());}else{Q(0,dh,4,L.dado);Q(dh,CH,5,L.wall);}};
  wall([-ix,-iz],[2.2,-iz],1);wall([2.2,-iz],[ix,-iz]);wall([-ix,-1.35],[-ix,-iz],1);wall([-ix,iz],[-ix,-1.35]);wall([ix,-iz],[ix,iz]);b.st(0);const trim=v?L.dk:0xe6d8bc;b.box(2.2,dh,-iz,ix,dh+.05,-iz+.03,trim);b.box(ix-.03,dh,-iz,ix,dh+.05,iz,trim);b.box(-ix,dh,-1.35,-ix+.03,dh+.05,iz,trim);
  {const P_=(x0,x1,y0,y1)=>{if(x1-x0<.01||y1-y0<.01)return;for(const[p,q,s,k]of[[y0,Math.min(y1,dh),4,L.dado],[Math.max(y0,dh),y1,5,L.wall]])if(q>p){b.st(s);b.quad([x1,p,iz],[x0,p,iz],[x0,q,iz],[x1,q,iz],k);}},c=[-ix,PZ_WINS[0][0],PZ_WINS[0][1],PZ_DOOR[0],PZ_DOOR[1],PZ_WINS[1][0],PZ_WINS[1][1],ix];P_(c[0],c[1],0,CH);P_(c[2],c[3],0,CH);P_(c[4],c[5],0,CH);P_(c[6],c[7],0,CH);for(const[p,q,y0,y1]of PZ_WINS){P_(p,q,0,y0);P_(p,q,y1,CH);b.st(7);b.box(p-.06,y0-.05,iz-.20,q+.06,y0+.005,iz+.1,L.oak,true);}P_(PZ_DOOR[0],PZ_DOOR[1],PZ_DOOR[2],CH);}
  yield;
  /* the door, swung back; beams */
  b.st(7);b.box(PZ_DOOR[1]+.03,.04,iz-1.30,PZ_DOOR[1]+.08,2.30,iz-.02,L.frame);b.st(6);b.box(PZ_DOOR[1]+.025,1.25,iz-1.12,PZ_DOOR[1]+.085,2.10,iz-.20,0x9cb4bc);b.st(9);b.ball(PZ_DOOR[1]+.0,1.08,iz-1.18,.035,0xc9b26a);
  b.st(7);for(const x of v?[-5.2,-2.6,0,2.6,5.2]:[-4.6,-.6,3.4])b.box(x-.11,CH-.22,-iz,x+.11,CH,iz,L.dk,true);if(v)b.box(-ix,CH-.36,.55,ix,CH-.20,.80,L.dk,true);
  yield;
  /* the counter: tiled front, oak ledge for the customers, marble where the work's done */
  b.st(8);b.box(-ix,0,-1.33,1.86,PZ_TOP-.04,-.42,L.tile);b.st(7);b.box(-ix,0,-.42,1.86,.12,-.40,L.dk);b.box(-ix,PZ_TOP-.04,-.47,1.9,1.09,-.41,L.oak);b.box(-ix,1.09,-.56,1.95,1.13,-.16,L.oak,true);for(const x of[-5.4,-3.6,-1.8,0,1.6]){b.box(x-.03,.80,-.42,x+.03,1.09,-.22,L.dk,true);}
  b.shade(-2.1,-.9,8.6,2.1,.55);b.solids.push([-6.4,1.93,-1.35,-.24]);
  {const m=new THREE.Mesh(new THREE.BoxGeometry(8.1,.04,.90),K.marbleM=PZ_FOODM({map:pzMarble(),gl:0}));const n=m.geometry.attributes.position.count;m.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3));m.position.set(-2.15,PZ_TOP-.02,-.90);g.add(m);}
  const T=PZ_TOP,food=new GB();
  for(const k of'AB'){const at=(u,w)=>pzB(k,u,w);
    /* rings let into the marble for the three sizes */
    for(const s of[10,12,14]){const[x,z]=at(0,PZ_CDEEP);b.st(9);b.geo(new THREE.RingGeometry(PZ_SIZE[s]-.0016,PZ_SIZE[s]+.0016,60),0xb08a3a,new THREE.Matrix4().makeRotationX(-Math.PI/2).setPosition(x,T+.0012,z));const t=picMesh(g,canTex(96,48,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#8a6a28';c.font='800 34px Rubik, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s+'"',w/2,h/2+2);}),.040,.020,...[at(PZ_SIZE[s]*.72+.008,PZ_CDEEP-PZ_SIZE[s]*.74-.004)].flatMap(q=>[q[0],T+.0015,q[1]]),0);t.material.transparent=true;t.rotation.set(-Math.PI/2,0,Math.PI);}
    /* tubs of toppings in a steel tray, cheese in a wooden bowl, sauces in pots, dough in its box */
    {const[x,z]=at(0,.75);b.st(9);b.box(x-.545,T,z-.185,x+.545,T+.028,z+.185,0xa8aeb2,true);}
    for(const[t,u,w]of pzTubs(K)){yield;const[x,z]=at(u,w);b.st(9);for(const[a,c,d,e]of[[-.094,.094,-.076,-.070],[-.094,.094,.070,.076],[-.094,-.088,-.076,.076],[.088,.094,-.076,.076]])b.box(x+a,T+.026,z+d,x+c,T+.052,z+e,0xcdd2d5,true);b.box(x-.09,T+.027,z-.072,x+.09,T+.030,z+.072,0x6e7478,true);const q=mulberry(t.charCodeAt(0));for(let i=0;i<26;i++)pzPiece(food,t,x+(q()-.5)*.13,T+.030+i*.0011*(1.2-Math.abs(q()-.5)),z+(q()-.5)*.095,q()*6.28,.05,q());}
    {const[x,z]=at(...PZ_CHB);b.st(7);b.tube([x,T,z],[x,T+.055,z],.085,.125,22,L.oak);b.tube([x,T+.012,z],[x,T+.040,z],.08,.112,22,0x6a4327,true);const q=mulberry(4);for(let i=0;i<46;i++){const a=q()*6.28,d=Math.sqrt(q())*.085;pzPiece(food,K.cheese,x+Math.cos(a)*d,T+.040+.030*(1-d/.09)*q(),z+Math.sin(a)*d,q()*6.28,0,q());}}
    [...K.sauces].forEach((s,i)=>{const[x,z]=at(...PZ_POTS[i]);b.st(9);b.tube([x,T,z],[x,T+.10,z],.076,.084,20,[0xb23a2a,0xd8c8a0,0x4a6a3a][i]);b.tube([x,T+.099,z],[x,T+.104,z],.086,.086,20,0xe8e2d2);food.tube([x,T+.080,z],[x,T+.086,z],.080,.080,20,new THREE.Color(PZ_SAUCE[s][1]),true);for(let i=0;i<3;i++)food.geo(new THREE.TorusGeometry(.018+i*.019,.003,5,18,4.6),new THREE.Color(PZ_SAUCE[s][1]).multiplyScalar(1.12),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(x,T+.087,z));});
    {const[x,z]=at(...PZ_DGH);b.st(7);b.box(x-.135,T,z-.17,x+.135,T+.012,z+.17,L.oak,true);for(const s of[-1,1]){b.box(x+s*.130-.006,T,z-.17,x+s*.130+.006,T+.055,z+.17,L.oak,true);b.box(x-.135,T,z+s*.165-.006,x+.135,T+.055,z+s*.165+.006,L.oak,true);}for(let i=0;i<6;i++)food.geo(new THREE.SphereGeometry(1,16,10,0,6.2832,0,1.6),(C,X,Y)=>C.setRGB(.955,.905,.80).multiplyScalar(.80+.2*clamp((Y-T)/.05,0,1)),new THREE.Matrix4().makeScale(.046,.040,.046).setPosition(x-.058+(i%2)*.116,T+.014,z-.104+Math.floor(i/2)*.104));}
    {const[x,z]=at(...PZ_SCRAP);b.st(9);b.tube([x,T,z],[x,T+.05,z],.05,.058,16,0x3a3c40);b.tube([x,T+.012,z],[x,T+.014,z],.048,.048,16,0x141416,true);for(let i=0;i<4;i++)food.geo(new THREE.SphereGeometry(.014,7,5),0xe8dcc0,new THREE.Matrix4().setPosition(x+Math.cos(i*1.7)*.022,T+.022,z+Math.sin(i*1.7)*.022));}
    pzLabels(K,g,at);yield;
    /* flour where it's been thrown */
    const fq=mulberry(k.charCodeAt(0));for(let i=0;i<150;i++){const a=fq()*6.28,d=.02+Math.pow(fq(),.6)*.27,[x,z]=at(Math.cos(a)*d*1.1,PZ_CDEEP+Math.sin(a)*d*.8);{const q=.001+fq()*.0035,w=.001+fq()*.0025;food.quad([x-q,T+.0008,z+w],[x+q,T+.0008,z+w*.6],[x+q*.8,T+.0008,z-w],[x-q*.7,T+.0008,z-w*.8],0xf6f2ea);}}}
  yield;
  /* two boards at the end for cutting, boxes flat and folded, the till and a bell */
  for(const k of'CD'){const[x,z]=pzB(k,0,PZ_CDEEP);b.st(7);b.tube([x,T,z],[x,T+.022,z],.215,.215,36,L.oak,true);b.box(x-.035,T,z+.19,x+.035,T+.021,z+.31,L.oak,true);b.st(0);b.tube([x,T+.0222,z],[x,T+.0226,z],.205,.205,36,v?0xb98450:0xa06c40,true);}
  b.st(0);for(let i=0;i<9;i++)b.box(-1.46+rn()*.01-.19,T+i*.011+.001,-.60,-1.46+rn()*.01+.19,T+i*.011+.010,-.60+.10,i%2?0xc49a68:0xd0aa78,true);
  for(let i=0;i<4;i++){const y=T+i*.046;b.box(-.42,y,-.90,-.06,y+.044,-.54,0xd0aa78,true);b.box(-.40,y+.0442,-.88,-.08,y+.0446,-.56,0xc42a1e,true);b.box(-.385,y+.0447,-.865,-.095,y+.0451,-.575,0xe0c090,true);}
  b.at(1.30,T,-.86,0).st(9);b.box(-.20,0,-.16,.20,.13,.16,0x3a2a20);b.quad([-.20,.13,-.16],[.20,.13,-.16],[.20,.24,.06],[-.20,.24,.06],0xb08a4a);b.quad([.20,.13,-.16],[-.20,.13,-.16],[-.20,.24,.06],[.20,.24,.06],0xb08a4a);for(let q=0;q<12;q++)b.cbox(-.13+(q%4)*.085,.150+Math.floor(q/4)*.030,-.115+Math.floor(q/4)*.058,.05,.016,.034,0xf0ece2);b.box(-.17,.20,.04,.17,.42,.14,0x3a2a20,true);b.st(6);b.box(-.13,.27,.139,.13,.38,.143,0x8ad0a0);b.box(-.13,.27,.037,.13,.38,.041,0x8ad0a0);b.m=null;
  b.st(9);b.tube([.62,T,-.98],[.62,T+.012,-.98],.055,.055,18,0x2a2c30,true);b.ball(.62,T+.018,-.98,.045,0xd8b45a,.036);b.tube([.62,T+.050,-.98],[.62,T+.064,-.98],.007,.007,8,0x2a2c30,true);
  b.st(9);b.tube([-6.0,1.96,-.55],[-.30,1.96,-.55],.010,.010,6,0xb08a4a);for(const x of[-5.7,-3.2,-.6])b.tube([x,1.96,-.55],[x,CH,-.55],.007,.007,5,0xb08a4a);
  pzOven(b,g,K);
  yield;
  /* peels on the wall, a rack of tins, the delivery shelf, a big fridge of drinks */
  for(const[x,h]of[[-5.35,1.0],[-5.70,.95]]){b.st(7);b.tube([x,.1,-5.12],[x,1.35+h*.4,-5.14],.014,.014,6,L.oak);b.st(9);b.box(x-.13,1.35+h*.4,-5.16,x+.13,1.35+h*.4+.30,-5.145,0xc8ccd0,true);}
  b.st(7);b.box(-1.85,1.38,-5.2,-.05,1.42,-4.92,L.oak,true);b.box(-1.85,1.80,-5.2,-.05,1.84,-4.92,L.oak,true);for(const y of[1.42,1.84])for(let x=-1.74;x<-.15;x+=.155+rn()*.05){const q=rn();b.st(0);if(q<.6){const c=_p(rn,v?[0x8a2436,0x3d5a6a,0xe3b02c]:[0xc42a1e,0x2f6a55,0xe3b02c]);b.tube([x,y,-5.05],[x,y+.17,-5.05],.055,.055,12,c,true);b.tube([x,y+.05,-5.05],[x,y+.12,-5.05],.0565,.0565,12,0xf4ecd4);}else{b.st(9);b.tube([x,y,-5.05],[x,y+.16,-5.05],.036,.036,10,q<.8?0x7a8a2c:0x4a2a14);b.tube([x,y+.16,-5.05],[x,y+.24,-5.05],.03,.013,8,q<.8?0x7a8a2c:0x4a2a14,true);}}
  b.st(9);b.box(-1.9,0,-5.2,-.1,.86,-4.62,0xb8bec2);b.box(-1.92,.86,-5.2,-.08,.90,-4.58,0xd0d5d8,true);for(const x of[-1.45,-.55]){b.box(x-.40,.10,-4.62,x+.40,.80,-4.60,0xc8ced2);b.tube([x-.12,.66,-4.585],[x+.12,.66,-4.585],.010,.010,6,0x6a7074);}b.solids.push([-1.95,-.05,-5.2,-4.58]);b.st(0);for(let i=0;i<3;i++)food.geo(new THREE.SphereGeometry(1,14,8),0xe8dcc0,new THREE.Matrix4().makeScale(.09,.07,.09).setPosition(-1.5+i*.24,.93,-4.9));b.st(0);b.box(-.62,.90,-5.05,-.22,1.20,-4.80,0xe8e0cc,true);b.box(-.60,.98,-4.80,-.24,1.12,-4.796,v?0x8a2436:0x2f6a55,true);
  b.st(7);b.box(.22,.84,-5.2,1.88,.90,-4.66,L.oak,true);b.box(.22,1.52,-5.2,1.88,1.56,-4.76,L.oak,true);for(const x of[.26,1.84])b.box(x-.04,0,-5.2,x+.04,1.95,-4.70,L.dk,true);b.solids.push([.18,1.92,-5.2,-4.64]);b.shade(1.05,-4.8,2.2,1.1,.5);
  picMesh(g,canTex(512,110,(c,w,h)=>{c.fillStyle=v?'#5a3218':'#1f4a3a';c.fillRect(0,0,w,h);c.fillStyle='#ffd98a';c.font='italic 900 50px Rubik, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('OUT FOR DELIVERY',w/2,h/2+3);}),1.30,.28,1.05,1.76,-4.93);
  b.st(9);b.box(5.42,0,-5.14,6.16,1.95,-4.46,0x9a2a22);b.st(6);b.box(5.46,.30,-4.459,6.12,1.80,-4.45,0x2a3a40);for(let j=0;j<4;j++)for(let i=0;i<6;i++){const c=[0xe8622a,0x4a9a5a,0xc42a1e,0xf0c23a][(i+j)%4];b.tube([5.52+i*.107,.36+j*.36,-4.43],[5.52+i*.107,.52+j*.36,-4.43],.030,.030,8,_gc.set(c).multiplyScalar(.85).clone());b.tube([5.52+i*.107,.52+j*.36,-4.43],[5.52+i*.107,.60+j*.36,-4.43],.024,.011,8,_gc.set(c).multiplyScalar(.7).clone(),true);}b.box(5.42,1.82,-4.46,6.16,1.93,-4.44,0xffe8c0);b.solids.push([5.38,6.2,-5.2,-4.42]);b.shade(5.8,-4.6,1.4,1.4,.5);
  yield;
  /* tables with cloths, chairs, something in a bottle */
  const table=(x,z)=>{b.at(x,0,z,0).st(9);b.tube([0,.02,0],[0,.72,0],.035,.035,8,0x2b2b2e);b.tube([0,0,0],[0,.055,0],.25,.23,14,0x2b2b2e,true);b.st(0);const n=8,s=.80/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++)b.quad([-.40+i*s,.745,-.40+(j+1)*s],[-.40+(i+1)*s,.745,-.40+(j+1)*s],[-.40+(i+1)*s,.745,-.40+j*s],[-.40+i*s,.745,-.40+j*s],L.cloth[(i+j)%2]);
      for(let q=0;q<4;q++){const a=q*Math.PI/2,ca=Math.cos(a),sa=Math.sin(a),W=(u,y,o)=>[ca*u+sa*o,y,-sa*u+ca*o];for(let i=0;i<n;i++)for(let j=0;j<2;j++){const u=-.40+i*s,y=.745-j*.09,dr=.012*Math.sin(i*1.9+q)*(j+1);b.quad(W(u,y-.09,.405+dr),W(u+s,y-.09,.405+dr),W(u+s,y,.40),W(u,y,.40),L.cloth[(i+j+1)%2]);}}
      b.st(9);b.tube([-.02,.745,-.30],[-.02,.86,-.30],.045,.042,10,0x3a5a2c);b.tube([-.02,.86,-.30],[-.02,.95,-.30],.036,.014,8,0x3a5a2c,true);b.st(0);b.tube([-.02,.95,-.30],[-.02,1.03,-.30],.011,.010,6,0xf4ecd8,true);b.st(6);b.ball(-.02,1.050,-.30,.011,0xffd070,.020);b.shade(0,0,1.6,1.6,.5);b.m=null;b.solid(x,z,.40,.40);};
  const chair=(x,z,a,no)=>{b.chair(x,z,a,v?0x9a6a3c:0x6e452b);if(no)b.seats.pop();};
  for(const[x,z,s]of PZ_TABLES){table(x,z);chair(x+s,z,Math.sign(s)*Math.PI/2,true);chair(x-s,z,-Math.sign(s)*Math.PI/2,false);}
  table(4.75,-2.55);chair(4.75,-1.78,0,true);chair(4.75,-3.32,Math.PI,true);table(-3.0,4.15);chair(-3.78,4.15,-Math.PI/2);chair(-2.22,4.15,Math.PI/2);
  if(v){b.at(6.02,0,2.6,0);for(const y of[1.25])0;b.m=null;}
  yield;
  /* pictures, the menu over the counter, best scores, plants and lamps */
  const frame=(tex,w,h,x,y,z,ry)=>{picMesh(g,tex,w,h,x,y,z,ry);b.at(x,y,z,ry).st(7);for(const s of[-1,1]){b.box(s*(w/2+.02)-.02,-h/2-.04,-.03,s*(w/2+.02)+.02,h/2+.04,.012,L.dk,true);b.box(-w/2-.04,s*(h/2+.02)-.02,-.03,w/2+.04,s*(h/2+.02)+.02,.012,L.dk,true);}b.m=null;};
  frame(pzMenuTex(K),1.12,1.33,3.35,1.95,-5.145,0);K.best=canTex(420,300,()=>{});K.clock=canTex(420,260,()=>{});frame(K.best,0.98,.70,-6.145,1.98,1.10,Math.PI/2);frame(K.clock,.92,.57,-1.0,2.42,-5.145,0);
  for(const[k,z,s]of[[1,2.6,-1],[3,2.2,1],[0,3.7,1]])frame(landscapeTex(k),.92,.69,s*6.145,2.0,z,-s*Math.PI/2);
  if(v){b.st(7);for(const s of[-1,1]){const A=[-6.12,1.35,3.6+s*.24],B=[-6.12,2.95,3.6-s*.24];b.tube(A,B,.035,.035,6,0xb8783a);}b.st(0);for(const s of[-1,1])b.tube([6.05,2.75,-1.2],[6.05,3.0,-1.2+s*.22],.018,.012,6,0xe8dcc0);b.ball(6.10,2.72,-1.2,.07,0xd8c8a8);}
  else{for(let k=0;k<3;k++){const x=-5.9+k*.0,z=-2.2-k*.55;b.st(0);for(let q=0;q<9;q++){b.ball(x+.05*Math.sin(q*2),2.55-q*.055,z+.05*Math.cos(q*2.4),.032,k===1?0xd23a20:0xe8dcc8);}b.tube([x,2.55,z],[x,CH,z],.006,.006,4,0xb08a5a);}}
  b.plant(1.55,4.75,1.0,rn);b.plant(-5.75,4.75,1.25,rn);b.plant(5.8,-.95,.7,rn);
  b.st(0);b.box(2.35,.031,3.5,3.65,.043,5.1,0x3a3230,true);
  const lampC=v?0x8a2436:0x2f5a44;for(const[x,z]of[...PZ_TABLES,[4.75,-2.55],[-3.0,4.15]])b.pendant(x,z,2.15,lampC);for(const x of[-5.2,-3.4,-1.45,.9])b.pendant(x,-1.0,2.42,lampC);
  b.people.push(look(rn,{kind:'coat',x:4.75,z:-1.80,yaw:0,pose:10}),look(rn,{kind:'casual',x:4.75,z:-3.30,yaw:Math.PI,pose:10}));
  yield;
  /* everybody's lamps, plus one for the fire that K.mat's tick makes flicker */
  K.fireL=new THREE.Vector4(-3.5,1.30,-2.75,1.1);const mat=K.mat=roomMat({amb:L.amb,lamp:L.lamp,lamps:[[-4.7,2.3,-1.0,.34],[-3.4,2.3,-1.0,.40],[-1.45,2.3,-1.0,.50],[.9,2.3,-1.0,.56],[-4.2,2.0,2.35,.58],[-1.35,2.0,2.75,.62],[4.6,2.0,.1,.58],[4.6,2.0,-2.6,.56],[2.6,2.9,3.4,.6],[-3.5,1.3,-2.75,1.1]]});mat.uniforms.uL.value[9]=K.fireL;
  g.add(new THREE.Mesh(b.build(),mat));{const G=food.build();G.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(food.k*2),2));g.add(new THREE.Mesh(G,pzTopMat()));}
  {const p=[],uv=[],idx=[];b.sh.forEach(([x,z,w,d],k)=>{const y=.046+k*.0004;p.push(x-w/2,y,z+d/2,x+w/2,y,z+d/2,x+w/2,y,z-d/2,x-w/2,y,z-d/2);uv.push(0,0,1,0,1,1,0,1);const q=k*4;idx.push(q,q+1,q+2,q,q+2,q+3);});const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(idx);const m=new THREE.Mesh(G,roomShade);m.renderOrder=1;g.add(m);}
  standing(b.people,g,true);return b.solids;}
function pzBuild(K){const s=K.s;if(!s)return;const g=new THREE.Group(),rot=Math.atan2(s.ox,s.oz),rx=s.oz,rz=-s.ox;g.position.set(s.x,s.y,s.z);g.rotation.y=rot;scene.add(g);K.g=g;const farW=pzOutside(K,g),inner=new THREE.Group();g.add(inner);inner.visible=false;K.inner=inner;
  const hx=PZ_HX,hz=PZ_HZ,RE=[[-hx,hx,-hz,-hz+.32],[-hx,-hx+.32,-hz,hz],[hx-.32,hx,-hz,hz],[-hx,PZ_DOOR[0],hz-.32,hz],[PZ_DOOR[1],hx,hz-.32,hz]];
  const rect=(x0,x1,z0,z1)=>addRect(s.x+(x0+x1)/2*rx+(z0+z1)/2*s.ox,s.z+(x0+x1)/2*rz+(z0+z1)/2*s.oz,(x1-x0)/2,(z1-z0)/2,rot);
  for(const r of RE)rect(...r);if(K.nv){for(const e of[-1,1])rect(e*(hx-.15)-.12,e*(hx-.15)+.12,hz+1.0,hz+1.26);rect(-4.9,.4,hz,hz+.42);}
  addRoof(s.x,s.z,hx,hz,rot);{const q=K.nv?[0,hz+.7,hx,.7]:[-2.15,hz+.6,3.2,.6];addRoof(s.x+q[0]*rx+q[1]*s.ox,s.z+q[0]*rz+q[1]*s.oz,q[2],q[3],rot);}
  K.scoot=new THREE.Mesh(pzScooter(K),furnMat);K.scoot.position.set(5.35,0,hz+(K.nv?2.1:1.35));K.scoot.rotation.set(0,Math.PI/2,.09,'YXZ');g.add(K.scoot);{const y=surfaceH(s.x+5.35*rx+(hz+1.35)*s.ox,s.z+5.35*rz+(hz+1.35)*s.oz)-s.y;K.scoot.position.y=y;}
  SHELLS.push({type:'pizza',name:K.name,loc:{name:K.place,type:'shop'},x:s.x,z:s.z,y:s.y,ox:s.ox,oz:s.oz,hw:hx,hd:hz,g,inner,farW,rx,rz,rects:RE,fx:s.x+3*rx+s.ox*(hz+1.2),fz:s.z+3*rz+s.oz*(hz+1.2),K});K.sh=SHELLS[SHELLS.length-1];roomLater(K.sh,170,()=>pzInside(K,inner));
  g.updateMatrixWorld(true);K.way={name:K.name+', '+K.place,type:'pizza',x:s.x+s.ox*(hz+s.gap+1.5),z:s.z+s.oz*(hz+s.gap+1.5),y:s.y};}
PZK.forEach(pzBuild);
PLK.pizza={name:'Pizzerias',near:'Pizza',col:'#d8502a',fg:'#fff0d0',pri:3.4};
PLG.pizza={f:'M3.200 6.400c5.600-3.200 12-3.200 17.600 0L12 21.600z',c:'M10.800 9.400a1.700 1.700 0 1 1-3.400 0a1.700 1.700 0 1 1 3.400 0M16.200 10.200a1.600 1.600 0 1 1-3.200 0a1.600 1.600 0 1 1 3.200 0M13.500 14.800a1.600 1.600 0 1 1-3.200 0a1.600 1.600 0 1 1 3.200 0'};
NEAR_ORDER.splice(1,0,'pizza');ROOM_LOOP.pizza=['cafe-room',.7];

/* ---------- what they asked for ----------
   A ticket: k c at the counter, m at a table, d to be delivered; size 10, 12 or 14; sa sauce; t toppings; no: what they can't stand;
   done 72 pale, 95 as it comes, 122 well done; cut: how many cuts they asked for, if they did; sp: a peculiar request */
const PZ_FOLK=['Mr Fenn','Dilys','Old Terry','Priya','Hamish','Nesta','Kofi','Bea','Gwyn','Wren','Callum','Ada','Ravi','Jools','Sid','Marguerite','Big Alan','Not So Big Alan','Dr Okafor','The Vicar'],PZ_FOLKN=['Herr Pohl','Liesl','Old Anton','Greta','Sepp','Hanna','Matthias','Vroni','The Postman','Klara','Little Jakob','Frau Winkler','Emil','The Stationmaster','Resi','Dr Lang','Benno','Ida'];
const PZ_ODD=[
 {id:'smile',s:'Make it a smiley face. It\'s for me',k:'cmd',ok:'"It\'s smiling at me! I\'m going to eat its face."',bad:'"That\'s not a smile. That\'s a cry for help."'},
 {id:'half',s:'Half and half. They mustn\'t touch',k:'cm',ok:'"A perfect border. Diplomats could learn from this."',bad:'"They\'re touching. We\'ve been over this."'},
 {id:'one',s:'',k:'cmd',ok:'"One. Exactly one. You listened."',bad:'"I said ONE. It wasn\'t a figure of speech."'},
 {id:'nocut',s:'Do NOT cut it',k:'cmd',ok:'"Uncut. I shall eat it like a sandwich the size of a hat."',bad:'"You cut it. I asked for one thing."'},
 {id:'four',s:'Four slices. I couldn\'t manage eight',k:'cmd',ok:'"Four slices! Any more and I\'d have burst."',bad:'"That isn\'t four slices. I can count to four."'},
 {id:'hide',s:'',k:'cmd',ok:'"Nobody will ever know what\'s under that cheese. Perfect."',bad:'"I said hide it! My husband\'s sitting right there!"'},
 {id:'loads',s:'',k:'cmd',ok:'"Now THAT is a lot. Don\'t look at me."',bad:'"I said loads. This is a garnish."'}];
function pzTicket(K,i,r){const pk=a=>a[Math.floor(r()*a.length)%a.length],easy=i<2,D=i===0?K.easy[0]:pk(easy?K.easy:K.menu),T={k:'cmcdmcdcmdcmdcmd'[i%16],n:D[0],sa:D[1],t:D[2],no:'',done:95,cut:0,size:easy?12:pk([10,12,12,12,14]),who:pk(K.nv?PZ_FOLKN:PZ_FOLK),seed:r()};
  if(i>2&&i%3===0){const o=pk(PZ_ODD.filter(o=>o.k.includes(T.k)));T.sp=o.id;T.odd=o.s;const X=[...K.tubs].filter(c=>!T.t.includes(c));
    if(o.id==='one'){const c=pk(K.nv?['d','m','i','t']:['o','c','a','y']);T.t=T.t.replace(c,'');T.one=c;T.odd='One '+{d:'gherkin',m:'mushroom',i:'sprig of lingonberries',t:'slice of potato',o:'olive',c:'chilli',a:'piece of pineapple',y:'anchovy'}[c]+'. Exactly one';}
    else if(o.id==='half'){const a=pk(X),b=pk(X.filter(c=>c!==a));T.n='Half and Half';T.t=(K.cheese)+a+b;T.half=a+b;T.odd=PZ_TOP_N[a][0].toUpperCase()+PZ_TOP_N[a].slice(1)+' one side, '+PZ_TOP_N[b]+' the other. They mustn\'t touch';}
    else if(o.id==='smile'){const c=K.nv?pk(['u','d']):pk(['p','o']);T.n='Something Cheerful';T.sa='t';T.t=K.cheese+c;T.face=c;T.odd=PZ_TOP_N[c][0].toUpperCase()+PZ_TOP_N[c].slice(1)+' in a smiley face, please. It\'s for me';}
    else if(o.id==='hide'){const c=K.nv?'s':'a';T.t=K.cheese+[...T.t].filter(q=>q!==c&&q!==K.cheese).slice(0,1).join('')+c;T.hide=c;if(T.sa==='q')T.sa='v';T.odd=PZ_TOP_N[c][0].toUpperCase()+PZ_TOP_N[c].slice(1)+', but hide it UNDER the cheese';}
    else if(o.id==='loads'){const c=K.nv?'t':'y';if(!T.t.includes(c))T.t+=c;if(T.sa==='q')T.sa='t';T.loads=c;T.odd=(K.nv?'Potato':'Anchovies')+'. Loads. Don\'t judge me';}
    T.cut=o.id==='nocut'?-1:o.id==='four'?2:0;}
  else if(!easy){const q=r();if(q<.24){T.done=122;}else if(q<.42){T.done=74;}else if(q<.62){const c=pk([...K.tubs].filter(c=>!T.t.includes(c)));T.no=c;}else if(q<.80&&T.t.length<4)T.t+=pk([...K.tubs].filter(c=>!T.t.includes(c)));}
  T.wait=(i<2?320:i<5?290:260)+(T.k==='d'?90:0);if(T.k==='d')T.to=Math.floor(r()*997);if(T.k==='m')T.tb=['cmcdmcdcmdcmdcmd'.slice(0,i+1).replace(/[^m]/g,'').length-1][0]%PZ_TABLES.length;return T;}
/* how many pieces make a proper helping, for the size and how much else is on it */
const pzWant=(T,c)=>{const a=Math.pow(PZ_SIZE[T.size]/.152,2),n=[...T.t].filter(q=>q!=='z'&&q!=='Z').length;return c==='z'||c==='Z'?9*a:c===T.one?1:c===T.loads?13*a:c===T.face?4:[9,9,6.5,5,4][Math.min(4,n)]*a;};

/* ---- and how it turned out: q out of 100, and what they say ---- */
const PZ_SAY={
 raw:['"It\'s still mooing. It\'s a PIZZA."','"Pale and cold in the middle, like my cousin."','"I think it\'s still dough. I could make a second one out of it."'],
 burnt:['"I asked for pizza. This is evidence."','"Lovely. Do you do it without the fire damage?"','"I can hear it crunching from the inside."'],
 side:['"Delicious on the left. On the right, archaeology."','"One half\'s perfect. The other half\'s a warning."'],
 size:['"I ordered a pizza. This is a rumour of one."','"It\'s a good size. Just not the one I asked for."'],
 round:['"What shape is that? No, really. My wife wants to know."','"It looks like a map of somewhere I wouldn\'t go."','"Rustic. That\'s the word I\'m going to use. Rustic."'],
 hole:['"There\'s a hole in it. The sauce has left the building."'],
 sauce:['"A bit dry. Did you wave the sauce at it?"','"The sauce is all in one corner, like a party I went to once."'],
 wrongsauce:['"That\'s not the sauce I asked for. It\'s fine. I\'m fine."'],
 missing:['"Very nice. Now, where\'s the rest of it?"','"I ordered {x}. I\'ve looked. I\'ve moved the cheese."'],
 extra:['"Surprise {x}. I don\'t love surprises."','"Is that {x}? I didn\'t ask for {x}."'],
 no:['"NO {X}. I said NO {X}. I was very clear about the {x}."','"I can see {x}. I can FEEL {x}."'],
 spread:['"All the good bits are on one side. I\'ll have to eat in circles."'],
 cuts:['"You might have cut it. I\'ve got one fork and no dignity."','"Interesting slicing. Was it dark?"'],
 late:['"Worth the wait. Just."','"I\'ve had a birthday since I ordered this."'],
 cold:['"Tasty. Cold as a landlord\'s heart, but tasty."','"It\'s had a long journey, hasn\'t it. We both have."'],
 ok:['"That\'ll do nicely."','"Not bad at all, that."','"Good. Solid. Like a well-made shed."'],
 good:['"Oh, that\'s lovely. Don\'t tell my mother."','"I\'d queue in the rain for that."','"That\'s a proper pizza, that is."'],
 top:['"I\'d like to speak to whoever made this. To propose."','"I\'ve gone quiet because it\'s perfect."','"I\'m not crying. It\'s the onions. There are no onions."']};
function pzJudge(K,it,T,waited,heat){const R=pzAvg(it),W=PZ_SIZE[T.size],L=[],add=(w,v,why,x)=>L.push([w,clamp(v,0,1),why,x]),ck=it.ck,av=pzMean(ck),sd=Math.sqrt(pzMean(ck.map(c=>(c-av)**2))),hot=Math.max(...ck);
  add(7,1-(Math.abs(R-W)/W-.09)/.26,'size');add(6,1-(Math.sqrt(pzMean(it.r.map(r=>(r-R)**2)))/R-.055)/.17,'round');const holes=it.holes.filter(h=>!h[1]).length;add(4,1-holes*.6-(it.holes.length-holes)*.08,'hole');
  /* sauce: does it reach most of the way across */
  {let n=0,h=0;for(let x=-.9;x<=.91;x+=.15)for(let z=-.9;z<=.91;z+=.15){if(x*x+z*z>.62)continue;n++;if(it.sp.some(p=>Math.hypot(p[0]-x*R,p[1]-z*R)<.036))h++;}const c=h/n;if(it.sp.length&&it.sa!==T.sa)add(14,.2,'wrongsauce');else add(14,(c-.12)/.55,'sauce');}
  /* toppings: enough of each, spread about, and nothing they didn't want */
  const all=T.t+(T.one||''),cnt={};for(const p of it.tp)cnt[p[0]]=(cnt[p[0]]||0)+1;let sum=0,worst=2,wx='',n=0;
  for(const c of all){const w=pzWant(T,c),h=cnt[c]||0,v=c===T.one?h?1:0:clamp(h/(w*.68),0,1)*(h>w*2.6&&c!==T.loads?.85:1);sum+=v;n++;if(v<worst){worst=v;wx=c;}}
  add(24,n?sum/n:1,'missing',wx);const ex=Object.keys(cnt).filter(c=>!all.includes(c)&&c!==T.no);add(6,1-ex.length*.45,'extra',ex[0]);if(T.no)add(18,cnt[T.no]?0:1,'no',T.no);
  {let x=0,z=0,m=0;for(const p of it.tp){x+=p[1];z+=p[2];m++;}if(m>3&&!T.sp)add(5,1-(Math.hypot(x/m,z/m)/R-.16)/.32,'spread');}
  add(22,av<T.done?1-(T.done-av-15)/38:1-(av-T.done-17)/48,av<T.done?'raw':'burnt');add(8,1-(sd-17)/42,'side');
  const cuts=it.cuts.length;if(T.cut>=0){const w=T.cut||3;add(6,T.cut?cuts===2?1:.15:cuts>=w?1:cuts/3.4,'cuts');}
  add(5,1-(waited/T.wait-.62)/.5,'late');add(5,(heat-22)/30,'cold');
  let q=0,w=0,bad=null;for(const[a,v,why,x]of L){q+=a*v;w+=a;const loss=a*(1-v);if(loss>1.9&&(!bad||loss>bad[0]))bad=[loss,why,x];}q=q/w*100;
  let odd=null;if(T.sp){odd=pzOddOk(it,T,cuts,cnt,R);q=q*.80+(odd?20:0);}
  if(av<34)q=Math.min(q,22);if(hot>205||av>165)q=Math.min(q,34);else if(hot>172)q=Math.min(q,66);
  q=Math.round(clamp(q,3,100));const S=PZ_ODD.find(o=>o.id===T.sp),pk=a=>a[Math.floor((T.seed*997+q)%a.length)];let why=T.sp&&(!odd||q>62)?0:av<34?'raw':hot>172?'burnt':q>=94&&!bad?'top':bad&&q<93?bad[1]:q>=94?'top':q>=80?'good':'ok';
  const x=bad&&bad[2]?PZ_TOP_N[bad[2]]:'';return{q,odd,why,say:why?pk(PZ_SAY[why]).replace(/\{X\}/g,x.toUpperCase()).replace(/\{x\}/g,x||'half of it'):odd?S.ok:S.bad};}
function pzOddOk(it,T,cuts,cnt,R){const P_=c=>it.tp.filter(p=>p[0]===c);
  if(T.sp==='nocut')return cuts===0;if(T.sp==='four')return cuts===2;if(T.sp==='one')return cnt[T.one]===1;if(T.sp==='loads')return(cnt[T.loads]||0)>=pzWant(T,T.loads)*.8;
  if(T.sp==='hide'){const L=P_(T.hide),i0=it.tp.findIndex(p=>p[0]===T.hide),after=it.tp.slice(i0+1).filter(p=>p[0]==='z'||p[0]==='Z').length;return L.length>2&&after>=5;}
  if(T.sp==='half'){const m=c=>{const L=P_(c);return L.length?[pzMean(L.map(p=>p[1])),pzMean(L.map(p=>p[2]))]:null;},a=m(T.half[0]),b=m(T.half[1]);if(!a||!b)return false;const d=[a[0]-b[0],a[1]-b[1]],l=Math.hypot(...d);if(l<R*.45)return false;const s=p=>(p[1]*d[0]+p[2]*d[1])/l;return P_(T.half[0]).filter(p=>s(p)<-.012).length+P_(T.half[1]).filter(p=>s(p)>.012).length<=1;}
  if(T.sp==='smile'){/* two eyes and a mouth that curves the right way, whichever way up it's served */
    const L=P_(T.face);if(L.length<5||L.length>26)return false;for(let k=0;k<24;k++){const a=k*Math.PI/12,c=Math.cos(a),s=Math.sin(a),Q=L.map(p=>[(p[1]*c+p[2]*s)/R,(-p[1]*s+p[2]*c)/R]),eyes=Q.filter(q=>q[1]<-.10),m=Q.filter(q=>q[1]>=.0).sort((x,y)=>x[0]-y[0]);if(eyes.length+m.length!==Q.length||m.length<3)continue;const l=eyes.filter(q=>q[0]<-.08),r=eyes.filter(q=>q[0]>.08);if(!l.length||!r.length||l.length+r.length!==eyes.length||eyes.length>6)continue;
      const A=m[0],B=m[m.length-1];if(B[0]-A[0]<.45)continue;const mid=m.filter(q=>Math.abs(q[0]-(A[0]+B[0])/2)<(B[0]-A[0])*.3);if(mid.length&&pzMean(mid.map(q=>q[1]))>(A[1]+B[1])/2+.05)return true;}return false;}
  return true;}
/* paid on how good it is, a tip if they're pleased, and for deliveries on how hot it got there */
const pzPay=q=>q<30?3:7+q*.10,pzTip=(q,heat,d)=>Math.round((q>=88?5:q>=72?3:q>=55?1:0)+(d?heat>=62?11:heat>=45?7:heat>=28?4:1:0));

/* ---- tickets, as written by whoever took the order ---- */
const PZ_TCOL={z:'#f4ecd0',Z:'#f0cf7c',p:'#b2301f',m:'#b89a74',o:'#2a2622',n:'#9a4a80',g:'#4a9238',h:'#e08c86',a:'#f0bc2c',b:'#3a8a2c',c:'#d42a18',y:'#8a6650',s:'#a63a34',u:'#9a5636',t:'#e8c868',r:'#4a6a42',i:'#c0182c',f:'#e8c060',l:'#a0703c',d:'#8aa83c'};
function pzTicketDraw(g,w,h,T,o){g.fillStyle='#fbf6e4';g.fillRect(0,0,w,h);g.fillStyle=T.k==='d'?'#2f6fb0':T.k==='m'?'#2f7a55':'#c4582a';g.fillRect(0,0,w,46);g.fillStyle='#fff';g.textBaseline='middle';g.textAlign='left';g.font='800 25px Rubik, sans-serif';g.fillText(T.k==='d'?'DELIVERY':T.k==='m'?'TABLE '+(T.tb+1):'COUNTER',14,25);g.textAlign='right';g.fillText(T.size+'"',w-14,25);
  g.textAlign='left';g.fillStyle='#22242a';let f=33;do g.font='italic 700 '+f+'px Georgia, serif';while(g.measureText(T.n).width>w-28&&--f>14);g.fillText(T.n,14,74);g.font='600 18px Rubik, sans-serif';g.fillStyle='#7a7468';g.fillText(T.who,14,102);
  let y=130;const line=(c,t,b)=>{g.fillStyle=c;g.strokeStyle='rgba(40,30,20,.5)';g.lineWidth=1.5;g.beginPath();g.arc(25,y,9,0,7);g.fill();g.stroke();g.fillStyle='#22242a';g.font=(b?'800 ':'600 ')+'22px Rubik, sans-serif';g.fillText(t,44,y+1);y+=27;};line(PZ_SAUCE[T.sa][1],PZ_SAUCE[T.sa][0][0].toUpperCase()+PZ_SAUCE[T.sa][0].slice(1));for(const c of T.t)line(PZ_TCOL[c],PZ_TOP_N[c][0].toUpperCase()+PZ_TOP_N[c].slice(1));
  const wrap=(t,c,q)=>{g.fillStyle=c;g.font='italic 700 '+q+'px Georgia, serif';let l='';for(const s of t.split(' ')){if(g.measureText(l+s).width>w-30){g.fillText(l,14,y);y+=q+3;l='';}l+=s+' ';}g.fillText(l,14,y);y+=q+6;};y+=2;
  if(T.no)wrap('NO '+PZ_TOP_N[T.no].toUpperCase()+'!','#c02a1c',24);if(T.done>100)wrap('Well done','#a8521a',24);if(T.done<90)wrap('Not too brown','#a8821a',24);if(T.odd)wrap(T.odd,'#c02a1c',22);
  /* how long they've got left, as a strip along the bottom, and who's on it */
  if(o){g.fillStyle='#e4dcc4';g.fillRect(0,h-34,w,34);g.fillStyle=o.left>.5?'#5aa04a':o.left>.22?'#e0a030':'#d03a24';g.fillRect(0,h-34,w*clamp(o.left,0,1),7);if(o.by){g.fillStyle='#4a4438';g.font='700 19px Rubik, sans-serif';g.fillText(o.by,12,h-12);}}}

/* ---------- the kitchen at work ---------- */
for(const K of PZK)Object.assign(K,{items:new Map(),views:new Map(),q:[],guests:[],tkt:new Map(),tag:'',n:0,spot:null,meal:null,run:null,back:0,t:0,spec:null,said:0,sl:0,lad:K.nv?'Seppi':'Dino'});
CARRY.pe={w:.055,y:1.13};CARRY.bx={w:.20,y:1.20};CARRY.pl={w:.17,y:1.20};
/* the shift that's going on here: mine, or the one I'm watching my mate do */
function pzShift(K){if(SHF.on&&SHF.on.job===K.job)return SHF.on;const m=shiftMates(K.job)[0];if(!m)return null;const s=m.s;if(!K.spec||K.spec.key!==s.key)K.spec={key:s.key,tk:[]};s.tk=K.spec.tk;return s;}
const pzOn=K=>SHF.on&&SHF.on.job===K.job?SHF.on:null;
const pzAt=(K,pl)=>{for(const it of K.items.values())if(it.pl===pl)return it;return null;};
const pzMine=K=>{const S=pzOn(K);if(!S)return null;for(const it of K.items.values())if(it.pl==='h'&&it.hold===S.slot)return it;return null;};
const pzTk=(K,i)=>{const S=pzShift(K);return S&&i<S.born.length?shiftTicket(S,i):null;};
/* change a pizza, and tell your mate */
function pzTouch(K,it,o){const S=pzOn(K);if(!S)return;if(o){if(o.pl&&o.pl!==it.pl&&o.since===undefined)o.since=S.t;Object.assign(it,o);}it.v++;it.by=S.slot;it.rev=(it.rev||0)+(o&&(o.ck||o.pl)?1:0);if(!K.q.includes(it))K.q.push(it);shiftDirty();}
/* one pizza a message: whatever's just changed, else each of mine in turn in case one got lost */
function pzOut(K){const S=pzOn(K);let it=K.q.shift();if(it&&!K.items.has(it.id))it=null;if(!it){const alive=new Set(myCrew().map(m=>m.s.slot)),lead=iLead(),L=[...K.items.values()].filter(q=>q.by===S.slot||lead&&!alive.has(q.by));if(L.length)it=L[K.sl++%L.length];}if(K.q.length)shiftDirty();return it?pzPack(it):0;}
function pzHeard(K,str){const it=pzUnpack(str);if(!it)return;const c=K.items.get(it.id);if(c){if(it.v<c.v||it.v===c.v&&it.by>=c.by)return;const rev=(c.rev||0)+1;Object.assign(c,it,{rev});}else if(K.items.size<26){it.rev=0;K.items.set(it.id,it);}}
/* the oldest ticket nobody's started */
function pzNext(K){const used=new Set([...K.items.values()].filter(i=>i.pl!=='x').map(i=>i.tk));return openTickets().find(T=>!used.has(T.i))||null;}
const pzToast=(a,b)=>toast(a,b);
function pzSay(K,l){toast(K.cook,l);}

/* the kitchen's own sounds. Until they're recorded, the nearest thing the game already has: [clip, how loud beside the real one] */
const PZ_SND={'pizza-dough':['ski-land',.55],'pizza-sauce':['bath-splash',.30],'pizza-sprinkle':['step-grass',.35],'pizza-peel':['step-wood',.60],'pizza-cut':['ticket-clip',.80],'pizza-box':['ticket-print',.75]};
function pzSnd(n,v,cool){if(SFX[n])sfx(n,v,cool);else{const q=PZ_SND[n];sfx(q[0],v*q[1],cool);}}
/* ---- at the marble ---- */
const PZ_TOOLS={};
function pzToolMesh(K,t){const k=K.nv+t;if(PZ_TOOLS[k])return PZ_TOOLS[k];let g;
  if(t==='ladle')g=pzGeo(p=>{p.tube([0,.006,0],[0,.030,0],.022,.034,16,0xb8bec4);p.tube([0,.004,0],[0,.007,0],.012,.022,16,0xb8bec4,true);p.tube([.030,.030,-.0],[.075,.165,-.05],.0048,.0048,6,0xc8ced2);});
  else if(t==='wheel')g=pzGeo(p=>{p.geo(new THREE.CylinderGeometry(.036,.036,.0025,28),0xd0d6da,new THREE.Matrix4().makeRotationZ(Math.PI/2).setPosition(0,.036,0));p.tube([0,.036,0],[.0,.075,.062],.006,.006,6,0x8a9096);p.tube([0,.070,.055],[0,.118,.135],.011,.013,10,0x3a2418,true);});
  else if(t==='peel')g=pzGeo(p=>{const S=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI;S.push([Math.cos(a)*.19,-Math.sin(a)*.19]);}const L=[[.19,.12],...S,[-.19,.12],[-.03,.19],[.03,.19]],k=p.k,c=new THREE.Color(0xc9ced2);for(const y of[.0035,0])for(let i=1;i<L.length-1;i++){const A=[L[0][0],y,L[0][1]],B=[L[i][0],y,L[i][1]],D=[L[i+1][0],y,L[i+1][1]];y?p.tri(A,B,D,c):p.tri(A,D,B,c);}void k;p.tube([0,.004,.17],[0,.03,1.15],.013,.014,8,0x9a6a3c,true);});
  else g=pzGeo(p=>{for(let i=0;i<(t==='z'||t==='Z'?5:3);i++)pzPiece(p,t,(i%2)*.018-.009,.004*i,(i>>1)*.016-.008,i*2.1,0,i*.37+.1);});
  const m=new THREE.Mesh(g,t==='peel'?PZ_FOODM({gl:0}):pzTopMat());m.frustumCulled=false;m.visible=false;return PZ_TOOLS[k]=m;}
function pzHoldTool(K,t,u,h,w,ry,W){if(K.tool&&K.tool.userData.t!==t)K.tool.visible=false;if(!t){K.tool=null;return;}const m=K.tool=pzToolMesh(K,t);m.userData.t=t;if(m.parent!==scene)scene.add(m);m.visible=true;m.position.set(...W.at(u,h,w));m.rotation.set(0,W.sh.g.rotation.y+W.yaw+(ry||0),0);}
/* a card in front of everything on the marble, saying what it is. One picture for the lot, one mesh a bench */
function pzLabels(K,g,at){const L=[['Dough',PZ_DGH[0],PZ_DGH[1]-.194,.016,.20,1.0],['Bin',PZ_SCRAP[0],PZ_SCRAP[1]-.060,.020,.085,.8],[PZ_TOP_N[K.cheese],PZ_CHB[0],PZ_CHB[1]-.128,.022,.19,.8]];
  [...K.sauces].forEach((s,i)=>L.push([PZ_SAUCE[s][0],PZ_POTS[i][0]-.088,PZ_POTS[i][1]-.052,.030,.135,1.2,-.71]));pzTubs(K).forEach(([t,u,w],i)=>L.push([PZ_TOP_N[t],u,i<5?.546:w-.083,i<5?.010:.050,.178,i<5?1.05:.75]));
  if(!K.lbl)K.lbl=canTex(1024,512,c=>{c.clearRect(0,0,1024,512);L.forEach(([t,,,,wd],i)=>{const cw=1024/3,ch=512/7,x=(i%3)*cw,y=Math.floor(i/3)*ch,W=cw-4,H=ch-4;c.fillStyle='#fbf4e0';c.fillRect(x+2,y+2,W,H);c.strokeStyle=K.nv?'#6a3a1c':'#2f6a4a';c.lineWidth=5;c.strokeRect(x+6,y+6,W-8,H-8);c.fillStyle='#241a14';c.textAlign='center';c.textBaseline='middle';const s=t[0].toUpperCase()+t.slice(1),sq=wd/.036/(W/H);let f=50;do c.font='800 '+f+'px Rubik, sans-serif';while(c.measureText(s).width/sq>W-30&&--f>16);c.save();c.translate(x+cw/2,y+ch/2+2);c.scale(1/sq,1);c.fillText(s,0,0);c.restore();});});
  const P=[],U=[],N=[],C=[];L.forEach(([,u,w,h,wd,tl,ya],i)=>{const H=.036,co=Math.cos(ya||0),si=Math.sin(ya||0),q=(a,b)=>{const d=b*H*Math.cos(tl),[x,z]=at(u+a*wd/2*co-d*si,w+a*wd/2*si+d*co);return[x,PZ_TOP+h+b*H*Math.sin(tl),z];},u0=(i%3)/3+.002,u1=u0+1/3-.004,v1=1-Math.floor(i/3)/7-.004,v0=v1-1/7+.008,A=[q(-1,0),q(1,0),q(1,1),q(-1,1)],T=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];for(const k of[0,1,2,0,2,3]){P.push(...A[k]);U.push(...T[k]);N.push(0,.85,-.53);C.push(1,1,1);}});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.add(new THREE.Mesh(G,K.lblM||(K.lblM=PZ_FOODM({map:K.lbl,gl:0}))));}
/* 48 pieces is as many as get sent to your mate. Past that a new one goes on where one of whatever there's most of comes off,
   so you're never told no with the last topping in your hand */
function pzRoom(it,t){if(it.tp.length<48)return;if(!it.full){it.full=1;toast('That\'s a full pizza','For every piece that goes on now, one falls off');}const n={};for(const p of it.tp)n[p[0]]=(n[p[0]]||0)+1;const c=Object.keys(n).sort((a,b)=>n[b]-(b===t?1.5:0)-n[a]+(a===t?1.5:0))[0];it.tp.splice(it.tp.findIndex(p=>p[0]===c),1);it.rev=(it.rev||0)+1;}
/* how high whatever's on the marble stands at u,w: the tray of tubs, the bowl, the pots, the box of dough, the pizza */
function pzHigh(u,w,P){let h=0;const up=v=>{if(v>h)h=v;};if(Math.abs(u)<.555&&w>.555&&w<.945)up(.068);if(Math.hypot(u-PZ_CHB[0],w-PZ_CHB[1])<.13)up(.078);for(const q of PZ_POTS)if(Math.hypot(u-q[0],w-q[1])<.092)up(.106);
  if(Math.abs(u-PZ_DGH[0])<.14&&Math.abs(w-PZ_DGH[1])<.18)up(.066);if(Math.hypot(u-PZ_SCRAP[0],w-PZ_SCRAP[1])<.062)up(.054);if(P&&Math.hypot(u,w-PZ_CDEEP)<P[0]+.01)up(P[1]);return h;}
/* hands and sleeves over all that, never through it. put() says where the hands go; they're lifted clear of what's under the fingers and all the way back up the arm */
function pzOver(W,H,put,pz){put();const P=pz(),tool=W.tool&&W.tool.length===1;for(const s of['r','l']){const q=H[s],sx=s==='r'?.27:-.27,L=W.up||(W.up={});let y=pzHigh(q[0],q[2],P)+(tool&&s==='r'?.030:.014);
    /* fingers, palm, wrist and forearm: each needs a bit more room under it, and the arm climbs on its way back to the shoulder anyway */
    const dx=sx-q[0],dz=-.37-q[2],l=Math.hypot(dx,dz)||1;for(let d=.04;d<Math.min(l,.62);d+=.045){const need=pzHigh(q[0]+dx/l*d,q[2]+dz/l*d,P);if(need)y=Math.max(y,need+(d<.10?.030:.048)-d*.16);}
    y=Math.max(y,q[1]);L[s]=L[s]===undefined?y:lerp(L[s],y,y>L[s]?.55:.22);const up=L[s]-q[1];q[1]=L[s];if(s==='r'&&W.tool&&up>0&&W.K.tool)W.K.tool.position.y+=up;}}
function pzBench(K,k){const S=pzOn(K);let it=pzAt(K,k);const c=PZ_CDEEP,W=shiftWork({id:k,sh:K.sh,x:PZ_BENCH[k],z:-1.35,yaw:Math.PI,y:PZ_TOP,u:[-.76,.76],w:[-.02,.93],eye:[0,.74,-.27],look:[0,0,.475],fov:53,tool:null,reach:1.0,K,
   leave(){pzHoldTool(K,null);},
   down(){it=pzAt(K,k);const u=W.cu,w=W.cw,near=(p,r)=>Math.hypot(u-p[0],w-p[1])<r;W.go=[u,w];W.bin=near(PZ_SCRAP,.075)?W.bin:0;
     if(Math.abs(u-PZ_DGH[0])<.15&&Math.abs(w-PZ_DGH[1])<.19){W.tool=null;if(it){toast('There\'s one on the go already');return;}const T=pzNext(K);it=pzNew(K.tag+(K.n++%36).toString(36),T?T.i:90);it.r=it.r.map(()=>.056+Math.random()*.004);it.pl=k;it.since=S.t;K.items.set(it.id,it);pzTouch(K,it);pzSnd('pizza-dough',.7);return;}
     if(near(PZ_SCRAP,.075)){if(!it)return;if(!W.bin){W.bin=1;toast('Bin this one?','Click again if you\'re sure');return;}W.bin=0;pzTouch(K,it,{pl:'x'});it=null;W.tool=null;sfx('step-grass',.6);return;}
     for(let i=0;i<3;i++)if(near(PZ_POTS[i],.095)){W.tool='s'+K.sauces[i];sfx('step-grass',.25);return;}
     if(near(PZ_CHB,.135)){W.tool=K.cheese;sfx('step-grass',.2);return;}
     for(const[t,x,z]of pzTubs(K))if(Math.abs(u-x)<.103&&Math.abs(w-z)<.085){W.tool=W.tool===t?null:t;sfx('step-grass',.2);return;}
     if(!it)return;const[x,z]=loc(u,w),e=Math.hypot(x,z)/pzEdge(it,Math.atan2(z,x));
     if(!W.tool){for(const h of it.holes)if(!h[1]){const R=pzEdge(it,h[0])*.56;if(Math.hypot(x-Math.cos(h[0])*R,z-Math.sin(h[0])*R)<.042){h[1]=true;pzTouch(K,it);pzSnd('pizza-dough',.5);return;}}if(e<1.15&&(it.sp.length||it.tp.length))toast('Too late to stretch it','It\'s got its clothes on');return;}
     if(e<1){W.last=null;put(0);}},
   up(){if(it&&it.pl===k)pzTouch(K,it);},
   drag(dt,du,dw){it=pzAt(K,k);if(!W.held||!it||!du&&!dw&&W.tool!==K.cheese)return;
     if(!W.tool){if(!it.sp.length&&!it.tp.length)stretch(dt,du,dw);return;}put(dt);},
   hands(H){pzOver(W,H,()=>{const n=it&&it.pl===k?it:null,h=n?pzThick(pzAvg(n)):0,R=n?pzAvg(n):.1,u=W.cu,w=W.cw,d=Math.hypot(u,w-c);
     if(!W.tool&&n&&d<R*1.35&&!n.sp.length&&!n.tp.length){const q=W.held?.004:.020;H.r=[u,h+q,w];H.l=[-u,h+q,2*c-w];if(u<0&&d>.02){const t=H.r;H.r=H.l;H.l=t;}H.rt=H.lt=.42;pzHoldTool(K,null);return;}
     if(W.tool&&W.tool.length===2){const y=W.held?.004:.026;H.rg={k:'pinch',p:[u+.064,y+.138,w-.048]};H.r=H.rg.p;H.l=n?[-R*.9,.02,c-R*.5]:[-.25,.02,.16];/* reaching over to the left, the other arm gets out of the way */const q=smooth(-.06,-.22,u);H.l=[lerp(H.l[0],-.50,q),H.l[1],lerp(H.l[2],.0,q)];pzHoldTool(K,'ladle',u,y,w,-1.2,W);}
     else if(W.tool){H.r=[u,.060+(W.held?-.02:0),w-.004];H.rt=.95;H.l=[lerp(-.25,-.50,smooth(-.06,-.22,u)),.02,lerp(.12,.0,smooth(-.06,-.22,u))];pzHoldTool(K,W.tool,u,.038+(W.held?-.018:0),w,0,W);}
     else{H.r=[u,.022,w];H.l=[Math.min(-.20,u-.2),.02,.14];pzHoldTool(K,null);}},()=>{const n=pzAt(K,k);return n?[pzAvg(n),pzThick(pzAvg(n))+(n.tp.length?.014:.006)]:null;});}});
  /* from the bench to the pizza's own space, whichever way it's turned */
  const loc=(u,w)=>{const x=u,z=-(w-c),s=Math.sin(it.ro),q=Math.cos(it.ro);return[x*q-z*s,x*s+z*q];};
  function stretch(dt,du,dw){const u=W.cu,w=W.cw-c,u0=u-du,w0=w-dw,d=Math.hypot(u,w),e=pzAvg(it);if(d<.010||d>e*1.45+.03)return;const f=Math.atan2(-w,u);let da=f-Math.atan2(-w0,u0);da=clamp(Math.atan2(Math.sin(da),Math.cos(da)),-.6,.6);const out=(d-Math.hypot(u0,w0)),th=f+it.ro,fast=Math.abs(da)/Math.max(dt,.008);
    it.ro-=da*.45;const early=S.res.size<2?1.7:1,big=1/(1+Math.max(0,e-.10)*7),g=.0085*Math.abs(da)*big;
    for(let i=0;i<12;i++){const a=i/12*6.28319;for(const s of[0,Math.PI]){let q=a-th-s;q=Math.atan2(Math.sin(q),Math.cos(q));const m=Math.exp(-q*q*2.2);it.r[i]+=m*g*(fast>15?1+.9*pzHash(i,Math.floor(S.t*6)):1)+(s?0:m*Math.max(0,out)*.40*big);}}
    const R=it.r.slice();for(let i=0;i<12;i++)it.r[i]=clamp(R[i]+((R[(i+1)%12]+R[(i+11)%12])/2-R[i])*Math.min(.5,dt*2.6*early),.045,.215);
    const A=pzAvg(it);for(let i=0;i<12;i++)if(it.holes.length<3&&(it.r[i]>.199||it.r[i]>.150&&it.r[i]>A*1.27)&&Math.random()<dt*(S.res.size<2?.5:1.1)){const a=((i/12*6.28319)%6.28319);if(!it.holes.some(h=>Math.abs(Math.atan2(Math.sin(h[0]-a),Math.cos(h[0]-a)))<.7)){it.holes.push([Math.round(a*14)/14,false]);pzSnd('pizza-dough',.9);toast('It\'s torn','Click the hole to pinch it shut');W.held=false;}}
    if((W.snd=(W.snd||0)+Math.abs(da))>2.6){W.snd=0;pzSnd('pizza-dough',.28,.7);}
    pzTouch(K,it);}
  /* whatever's in your hand goes on where you're pointing */
  function put(dt){const u=W.cu,w=W.cw,[x,z]=loc(u,w),e=Math.hypot(x,z)/pzEdge(it,Math.atan2(z,x)),L=W.last,far=L?Math.hypot(u-L[0],w-L[1]):9,t=W.tool,ch=t===K.cheese;
    if(t.length===2){if(e>.97||far<.026)return;if(it.sp.length&&it.sa!==t[1]){if(!W.mix){W.mix=1;toast('One sauce is plenty');}return;}if(it.sp.length>=42)return;it.sa=t[1];it.sp.push([pzq(x),pzq(z)]);W.last=[u,w];if(it.sp.length%4===1){pzSnd('pizza-sauce',.4,1.2);}pzTouch(K,it);return;}
    W.ct=(W.ct||0)-dt;if(ch?far<.012&&W.ct>0:far<.046)return;if(e>1)return;W.last=[u,w];W.ct=.11;const j=ch?.017:.004;const px=x+(Math.random()-.5)*2*j,pz=z+(Math.random()-.5)*2*j;if(Math.hypot(px,pz)/pzEdge(it,Math.atan2(pz,px))>.97)return;pzRoom(it,t);it.tp.push([t,pzq(px),pzq(pz)]);pzSnd('pizza-sprinkle',.35);pzTouch(K,it);}
}
/* what's still to do, in as few words as will do. Only what the ticket says and what you can see */
function pzHint(K,it,W){const T=it&&it.tk<90?pzTk(K,it.tk):pzNext(K),up='  ·  E: ';if(!it)return T||S_open()?'Take a ball of dough from the box'+'  ·  E: Step back':'Nothing on the rail. You can make one anyway';
  const R=pzAvg(it),Z=T?PZ_SIZE[T.size]:.152;if(it.holes.some(h=>!h[1]))return'Click the hole to pinch it shut';
  if(!it.sp.length&&!it.tp.length&&R<Z*.93)return'Hold and go round and round to stretch it'+(T?' to the '+T.size+'" ring':'');
  if(!T)return'Whatever you fancy'+up+'On to the peel';if(it.sp.length<Math.min(16,17*Math.pow(R/.152,2))&&(!it.tp.length||!it.sp.length))return(R>Z*1.08&&!it.sp.length?'That\'s big enough! ':'')+(W.tool==='s'+T.sa?'Hold, and spiral out from the middle':'Now '+PZ_SAUCE[T.sa][0]+': click the pot');
  const n={};for(const p of it.tp)n[p[0]]=(n[p[0]]||0)+1;const miss=[...(T.t+(T.one||''))].filter(c=>(n[c]||0)<pzWant(T,c)*.62);
  if(miss.length){const c=miss[0],h=T.hide&&miss.includes(T.hide)&&miss.length>1?T.hide:c,on=W.tool===h;return(on?h===K.cheese?'Hold and scatter it about: ':'Click to put it where you want it: ':'Still to go on: ')+miss.map(q=>PZ_TOP_N[q]).join(', ')+(miss.length<3&&it.tp.length?up+'On to the peel':'');}
  return'Looks right to me'+up+'On to the peel';}
const S_open=()=>openTickets().length>0;
function pzBenchUse(K,k){const it=pzAt(K,k);if(!it){leaveWork();return;}if(pzAvg(it)<.085){toast('Stretch it a bit first');return;}pzTouch(K,it,{pl:'h',hold:pzOn(K).slot});leaveWork();sfx('step-wood',.35);}

/* ---- at the oven ---- */
const pzFree=(K,s)=>[...s].filter(c=>!pzAt(K,c));
function pzOvenWork(K){const S=pzOn(K);let turned=0;const spot=(u,w,want)=>{let b=null,bd=want?.34:.25;for(const c of'123'){const it=pzAt(K,c);if(!it===!!want){const d=Math.hypot(PZ_SPOT[c][0]-PZ_OV[0]-u,-2.99-PZ_SPOT[c][1]-w);if(d<bd){bd=d;b=want?c:it;}}}return b;};
  const W=shiftWork({id:'O',sh:K.sh,x:PZ_OV[0],z:-2.99,yaw:0,y:PZ_HEARTH,back:.50,u:[-.30,.62],w:[.22,1.16],eye:[.02,.50,-.42],look:[.10,.04,.66],fov:56,speed:.9,cu:.18,cw:.5,
   leave(){pzHoldTool(K,null);},spot,
   down(){turned=0;W.on=spot(W.cu,W.cw);if(pzMine(K))pzOvenIn(K,W);},
   up(){const it=W.on;W.on=null;if(it&&PZ_SPOT[it.pl]&&!pzMine(K)){if(turned<.12)turn(it,Math.PI/2);else pzTouch(K,it);}},
   drag(dt,du,dw){const it=W.on;if(!W.held||!it||!PZ_SPOT[it.pl]||pzMine(K))return;const x=W.cu-(PZ_SPOT[it.pl][0]-PZ_OV[0]),z=-(W.cw+2.99+PZ_SPOT[it.pl][1]);if(Math.hypot(x,z)<.02)return;let da=Math.atan2(z,x)-Math.atan2(z+dw,x-du);da=Math.atan2(Math.sin(da),Math.cos(da));turned+=Math.abs(da);if(Math.abs(da)>.002&&turned>.12)turn(it,-da,true);},
   hands(H){const u=W.cu,w=W.cw;const h=pzMine(K),y=h?.012:.003,w0=w-(h?0:.27),a=Math.atan2(-(u-(u*.45+.03)),(w+.02)),z=Math.max(.23,Math.hypot(u*.55-.03,w0+.02)-.20),on=z=>({p:[u+z*Math.sin(a),y+.004+.0265*(z-.17),w0-z*Math.cos(a)],ax:[-Math.sin(a),-.026,Math.cos(a)],r:.0135,hi:.9});/* both hands round the handle */H.lg=on(z);H.rg=on(z+.21);H.l=H.lg.p;H.r=H.rg.p;pzHoldTool(K,'peel',u,y,w0,a,W);}});
  function turn(it,a,quiet){pzTouch(K,it,{ck:pzCook(it,S.t),since:S.t,ro:it.ro+a});if(!quiet){pzSnd('pizza-peel',.5);}}}
function pzOvenIn(K,W){const it=pzMine(K),S=pzOn(K);if(!it)return;const c=W.spot(W.cu,W.cw,true)||pzFree(K,'123')[0];if(!c){toast('The oven\'s full');return;}pzTouch(K,it,{pl:c,since:S.t,out:0});pzSnd('pizza-peel',.7);W.held=false;W.on=null;}
const pzLook=(it,ck)=>{const a=pzMean(ck),d=Math.max(...ck)-Math.min(...ck),w=a<30?'Still pale':a<62?'Coming on':a<82?'Lightly done':a<110?'Golden':a<135?'Well done':a<165?'Catching!':'On fire!';return w+(d>46&&a<135?', but one side\'s well ahead. Turn it':'');};
function pzOvenHint(K,W){if(pzMine(K))return'Click: Slide it in'+'  ·  '+'W: Step back';const it=W.on||W.spot(W.cu,W.cw);if(!it)return pzFree(K,'123').length===3?'The fire\'s on the left  ·  E: Step back':'Point at a pizza  ·  E: Step back';return pzLook(it,pzCook(it,pzOn(K).t))+'  ·  Click or drag: Turn it  ·  E: Take it out';}
function pzOvenUse(K){const W=SHF.work,S=pzOn(K);if(pzMine(K)){pzOvenIn(K,W);return;}const it=W.spot(W.cu,W.cw);if(!it){leaveWork();return;}pzTouch(K,it,{ck:pzCook(it,S.t).map(c=>Math.round(c/3)*3),pl:'h',hold:S.slot,since:S.t,out:S.t});leaveWork();pzSnd('pizza-peel',.7);}

/* ---- at the boards ---- */
function pzBoard(K,k){const c=PZ_CDEEP,W=shiftWork({id:k,sh:K.sh,x:PZ_BENCH[k],z:-1.35,yaw:Math.PI,y:PZ_TOP+.022,u:[-.30,.30],w:[.02,.68],eye:[0,.66,-.22],look:[0,0,.36],fov:50,cu:.2,cw:.55,leave(){pzHoldTool(K,null);},
   down(){W.a=[W.cu,W.cw];},up(){slice();},drag(){if(W.held&&W.a&&Math.hypot(W.cu-W.a[0],W.cw-W.a[1])>.42)slice();},
   hands(H){const u=W.cu,w=W.cw,d=W.held&&W.a?Math.atan2(W.a[0]-u,W.a[1]-w):0;W.dir=lerp(W.dir||0,Math.abs(d)>1.57?d-Math.sign(d)*Math.PI:d,.25);{const q=W.dir,sn=Math.sin(q),cs=Math.cos(q);H.rg={p:[u+.098*sn,.109,w-.098*cs],ax:[-.080*sn,-.048,.080*cs],r:.0125,hi:.9};H.r=H.rg.p;}H.l=[-.15,.03,c-.13];pzHoldTool(K,'wheel',u,.012,w,W.dir,W);}});
  function slice(){const it=pzAt(K,k),a=W.a;W.a=null;if(!it||!a)return;const du=W.cu-a[0],dw=W.cw-a[1],l=Math.hypot(du,dw),R=pzAvg(it);if(l<.10)return;const wx=a[0],wz=-(a[1]-c),dx=du/l,dz=-dw/l,s=Math.sin(it.ro),q=Math.cos(it.ro),lx=wx*q-wz*s,lz=wx*s+wz*q,ex=dx*q-dz*s,ez=dx*s+dz*q;let t=Math.atan2(ez,ex);if(t<0)t+=Math.PI;if(t>=Math.PI-.02)t=0;const o=-Math.sin(t)*lx+Math.cos(t)*lz;if(Math.abs(o)>Math.min(.095,R*.8)||l<R*.7||it.cuts.length>=6)return;
    it.cuts.push([Math.round(t*28)/28,Math.round((o+.1)*450)/450-.1]);pzTouch(K,it);pzSnd('pizza-cut',.7);}}
function pzBoardHint(K,k){const it=pzAt(K,k);if(!it)return'E: Step back';const T=it.tk<90&&pzTk(K,it.tk),n=it.cuts.length,to=T?T.k==='m'?'Plate it for table '+(T.tb+1):'Box it for '+T.who:'Box it';return(T&&T.cut<0?'Leave it whole, they said':n?n*2+' slices':'Hold and drag right across to cut')+'  ·  E: '+to;}
function pzBoardUse(K,k){const it=pzAt(K,k);if(!it){leaveWork();return;}const T=it.tk<90&&pzTk(K,it.tk);pzTouch(K,it,{pl:'h',hold:pzOn(K).slot,box:T&&T.k==='m'?2:1});leaveWork();pzSnd('pizza-box',.6);}

/* ---------- walking about in there: what E would do where you're standing ---------- */
function pzSpot(K){const S=pzOn(K),sh=K.sh;if(!P.foot||SHF.work||CINE.sit)return null;
  const j=P.job&&P.job.shift===K.id?P.job:null;if(j&&j.at==='hand'&&!P.inside&&Math.hypot(FT.x-j.dest.x,FT.z-j.dest.z)<2.7)return['E: Hand over the pizza',()=>pzArrive(K)];
  if(P.inside!==sh)return null;const[lx,lz]=toLocal(sh,FT.x,FT.z),a=FT.yaw-sh.g.rotation.y,fx=-Math.sin(a),fz=-Math.cos(a),near=(x,z,r,face)=>{const dx=x-lx,dz=z-lz,d=Math.hypot(dx,dz);return d<r&&(face===undefined||(dx*fx+dz*fz)/(d||1)>face);};
  /* a plate of your own, bought and paid for */
  if(K.meal&&!K.meal.at){const q=seatNear();return q?['E: Sit down and eat',()=>pzSitEat(K,q)]:['Find a chair and tuck in',()=>{}];}
  if(!S){if(near(1.35,-1.95,2.6,.35)&&lx<2.9)return[(pzShift(K)?'E: Join in, or order from '+K.cook:'E: Talk to '+K.cook),()=>pzMenu(K)];return null;}
  const h=pzMine(K),busy=k=>myCrew().find(m=>m.s.hands&&m.s.hands.id===k),behind=lz<-1.2&&lx<2.4;
  /* somebody to give it to */
  if(h&&h.box){for(const T of openTickets()){const g=K.guests.find(g=>g.T.i===T.i);if(!g||g.st!=='wait')continue;if(T.k==='m'&&near(PZ_TABLES[T.tb][0],PZ_TABLES[T.tb][1],1.45))return['E: Serve '+T.who,()=>pzServe(K,h,T)];}
    let b=null,bd=1.35;for(const T of openTickets())if(T.k==='c'){const g=K.guests.find(g=>g.T.i===T.i&&g.st==='wait');if(!g)continue;const d=Math.hypot(g.x-lx,(g.z-lz)*.6)+(T.i===h.tk?-.5:0);if(d<bd&&lx>-.75){bd=d;b=T;}}if(b)return['E: Hand it to '+b.who,()=>pzServe(K,h,b)];}
  if(h)for(const m of myCrew())if(m.m&&m.st.foot&&Math.hypot(m.m.fx-FT.x,m.m.fz-FT.z)<1.5&&!m.s.hands&&![...K.items.values()].some(i=>i.pl==='h'&&i.hold===m.s.slot)){const[mx,mz]=toLocal(sh,m.m.fx,m.m.fz);if(near(mx,mz,1.5,.75))return['E: Hand it to '+m.name,()=>{pzTouch(K,h,{hold:m.s.slot});sfx('step-wood',.25);}];}
  if(behind&&fz>.15&&lz>-2.5){
    for(const k of'AB')if(Math.abs(lx-PZ_BENCH[k])<.88){const m=busy(k),it=pzAt(K,k);if(m)return[m.name+' is on this one',()=>{}];if(h){if(it)return['There\'s one on here already',()=>{}];if(h.out||h.box)return['That one\'s cooked. The boards are along to the right',()=>{}];return['E: Put it back on the marble',()=>{pzTouch(K,h,{pl:k});pzBench(K,k);}];}
      const T=it?it.tk<90&&pzTk(K,it.tk):pzNext(K);return[it?'E: Carry on with '+(T?T.who+'\'s':'this one'):T?'E: Start '+T.who+'\'s '+T.n:'E: Work at the marble',()=>pzBench(K,k)];}
    for(const k of'CD')if(Math.abs(lx-PZ_BENCH[k])<.5){const m=busy(k),it=pzAt(K,k);if(m)return[m.name+' is on this one',()=>{}];if(h&&!it)return[h.box?'E: Put it down':'E: Put it on the board',()=>{const b=h.box;pzTouch(K,h,{pl:k});sfx('step-wood',.3);if(!b)pzBoard(K,k);}];if(!h&&it)return[it.box?'E: Pick it up':'E: Cut it',()=>{if(it.box)pzTouch(K,it,{pl:'h',hold:S.slot});else pzBoard(K,k);}];if(h)return['There\'s one on here already',()=>{}];}
    if(!h&&Math.abs(lx-.62)<.42)return['E: Ring the bell',()=>{K.ding=(K.ding||0)+1;pzDing(K);shiftDirty();}];}
  if(behind&&fz<-.15&&Math.abs(lx-PZ_OV[0])<1.15&&lz>-3.3){if(h&&h.box)return null;const n=[...'123'].filter(c=>pzAt(K,c)).length,m=busy('O');if(m)return[m.name+' is at the oven',()=>{}];return h?h.out?['E: Give it a bit longer',()=>pzOvenWork(K)]:['E: Slide it into the oven',()=>pzOvenWork(K)]:n?['E: See to the oven',()=>pzOvenWork(K)]:null;}
  if(behind&&lx>0&&lx<2.2&&lz<-3.3&&fz<0){const T=h&&h.tk<90&&pzTk(K,h.tk);if(h&&h.box){const f=pzFree(K,'FGH')[0];return f?['E: Leave it for '+K.lad+' to take',()=>{pzTouch(K,h,{pl:f});sfx('step-wood',.35);}]:null;}if(!h){const it=[...'FGH'].map(c=>pzAt(K,c)).filter(Boolean).sort((p,q)=>Math.abs(PZ_RACK[p.pl][0]-lx)-Math.abs(PZ_RACK[q.pl][0]-lx))[0];if(it){const t=it.tk<90&&pzTk(K,it.tk);return['E: Take '+(t?t.who+'\'s':'it')+' yourself',()=>pzTouch(K,it,{pl:'h',hold:S.slot})];}}void T;}
  if(!h&&near(1.35,-1.95,1.7,.4))return['E: A word with '+K.cook,()=>pzMenu(K)];
  return h&&h.box?[pzWhere(K,h),()=>{}]:null;}
/* what to do with what's in your arms */
function pzWhere(K,it){const T=it.tk<90&&pzTk(K,it.tk),S=pzOn(K);if(!T||S.res.has(it.tk))return'Somebody might still want it';return T.k==='d'?'Out to the bike with it: '+pzAddr(K,T.to).name:T.k==='m'?'Table '+(T.tb+1)+': '+T.who:T.who+' is at the counter';}
function pzDing(K){const[x,z]=toWorld(K.sh,.62,-.98);sfxAt('order-bell',1,x,K.sh.y+1,z);if(!SFX['order-bell'])sfxAt('shop-bell',.8,x,K.sh.y+1,z);}
/* done and handed over */
function pzServe(K,it,T){const S=pzOn(K),j=pzJudge(K,it,T,S.t-S.born[T.i],pzHeat(K,it,S.t)),pay=pzPay(j.q),tip=pzTip(j.q,0,false);if(!shiftDone(T.i,j.q,pay,tip))return;pzTouch(K,it,T.k==='m'?{pl:'t',tk:T.i,box:2}:{pl:'x'});K.lastSay=j;toast(starTxt(j.q)+'  '+T.who,j.say);sfx('step-wood',.4);pzHappy(K,T,j.q);}
function pzHappy(K,T,q){const g=K.guests.find(g=>g.T.i===T.i);if(g){g.q=q;g.hi=q>=72?2.4:0;}if(q>=93&&Math.random()<.6)AMB.later.push([3.4,()=>pzSay(K,K.nv?'"Hm. Good. Do not let it go to your head."':'"Did you see their FACE? That\'s why we do it."')]);}

/* ---------- a pizza of your own ---------- */
function pzMenu(K){const S=pzOn(K),v=pzShift(K),b=shiftBoard(K.id),kinds=[...K.easy.slice(0,1),...K.menu.filter(m=>m[0]!==K.easy[0][0])].slice(0,S?0:4),R=[];
  if(!S)if(v)R.push({label:'Put an apron on and join in',sub:'There\'s room for two at the marble',price:K.job.pay,act:()=>{closeBoard();clockOn(K.id);}});
    else R.push({label:'A normal shift',sub:'About six minutes, a few orders at a time. You keep what you make',price:'£600 to £1,300',act:()=>{closeBoard();clockOn(K.id,'0');}},{label:'A busy shift',sub:'The same six minutes, and everybody\'s hungry at once',price:K.job.pay,act:()=>{closeBoard();clockOn(K.id,'1');}});
  else R.push({label:'How are we doing?',sub:S.res.size+' done, '+openTickets().length+' waiting, '+(S.t<K.job.len?fmtTime(K.job.len-S.t)+' to go':'last orders'),price:'£'+shiftSum(S).pay,act:closeBoard},{label:'Take my apron off early',sub:'You\'re paid for what you\'ve done',act:()=>{closeBoard();clockOff('off');}});
  if(!S&&!K.meal)for(const[n,s,t]of kinds){const c=8+t.length;R.push({label:n,sub:(s==='t'?'':PZ_SAUCE[s][0]+', ')+[...t].map(c=>PZ_TOP_N[c]).join(', '),price:'£'+c,act:()=>{if(P.job&&P.job.at==='hand'){toast('Not with a parcel in your arms');return;}if(P.cash<c){toast('Not enough cash');return;}P.cash-=c;ledger(n,-c);note('Bank','£'+c+' · '+n);closeBoard();pzBuy(K,s,t);}});}
  if(b.length)R.push({label:'Best shifts',sub:b.slice(0,4).map(r=>r[0]+' £'+r[1]).join(' · '),act:closeBoard});
  R.push({label:S?'Back to it':'Just looking',sub:S?'':'It\'s warm in here, at least',act:closeBoard});openMenu(K.name,R);}
function pzBuy(K,s,t){const it=pzNew('own',90);it.r=it.r.map(()=>.146+Math.random()*.008);it.sa=s;for(let q=0;q<28;q++){const a=q*.92,r=.016+q*.0040;it.sp.push([Math.cos(a)*r,Math.sin(a)*r]);}
  [...t].forEach((c,k)=>{const n=c===K.cheese?11:8;for(let q=0;q<n;q++){const a=q*2.4+k*1.1,r=.114*Math.sqrt((q+.5)/n);it.tp.push([c,Math.cos(a)*r,Math.sin(a)*r]);}});it.ck=it.ck.map(()=>92+Math.random()*16);it.cuts=[[0,0],[.785,0],[1.571,0],[2.356,0]];it.box=2;it.pl='h';
  K.meal={it,eat:0,at:null,V:pzView()};pzPlate(K.meal.V);SHF.hand={k:'pl',d:'own'};sfx('step-wood',.4);pzSay(K,K.nv?'"Sit. It will not eat itself."':'"Anywhere you like. Mind, it\'s hot."');}
function pzSitEat(K,q){SITS.near=q;if(!sitUse())return;const M=K.meal;SHF.hand=null;M.at=[q.x-Math.sin(q.yaw)*.62,K.sh.y+.748,q.z-Math.cos(q.yaw)*.62];if(M.V.g.parent)M.V.g.parent.remove(M.V.g);scene.add(M.V.g);M.V.g.position.set(...M.at);M.V.g.rotation.set(0,q.yaw,0);FT.pitch=-.5;}
function pzBite(K){const M=K.meal;M.eat++;P.warm=Math.min(100,P.warm+14);sfx('step-grass',.35);if(M.eat>=8){pzMealGone(K);pzSay(K,pick(K.nv?['"All of it. Good."','"The plate is not part of it. Close, though."']:['"Clean plate! I could kiss you. I won\'t."','"Best thing you\'ve done all day, that."']));}else if(M.eat===1)toast('Hot, stringy and exactly right');else if(M.eat===5)toast('You could stop now. You won\'t');}
function pzMealGone(K){if(!K.meal)return;pzDrop(K.meal.V);K.meal=null;if(SHF.hand&&SHF.hand.d==='own')SHF.hand=null;}

/* ---------- deliveries ----------
   The parcel is an ordinary one (cargo.js): in your arms, on the bike, off again. Its clock is how long till it's cold */
const PZ_TIER={name:'Pizza',ref:16,slack:0,rate:0,cargo:['Hot pizza'],col:'#ff8a4a',fragile:true};
{const p=new GB(),k=0xd0aa78,k2=0xb98f5e;p.box(-.20,0,-.20,.20,.045,.20,k,true);p.box(-.202,.030,-.202,.202,.034,.202,k2,true);p.box(-.17,.0455,-.17,.17,.0462,.17,0xc42a1e,true);p.box(-.155,.0463,-.155,.155,.0468,.155,0xe6c898,true);const f=(s,c,y)=>{for(let i=0;i<14;i++){const t=i/14,u=(i+1)/14,w=q=>s*.085*Math.pow(Math.sin(Math.PI*Math.pow(1-q,.72)),.9),z=q=>.10*s*(1-2*q)+.012;p.quad([-w(t),y,z(t)],[w(t),y,z(t)],[w(u),y,z(u)],[-w(u),y,z(u)],c);}};f(1,0xe8622a,.0472);f(.55,0xffd15a,.0476);
 _kg.set('Hot pizza',{geo:p.build(),w:.40,h:.05,hold:1.13});}
const PZ_STREET=['Cobbler Row','Lantern Lane','Tannery Street','Weighbridge Road','Sixpenny Hill','Old Gasworks Road','Larder Street','Ribbon Yard','Spanner Street','Magistrate\'s Walk','Duck Lane','Clement Street'],PZ_STREETN=['Church Rise','Cowbell Lane','Miners\' Steps','Sledge Road','Larch Row','Spring Street','Station Terrace','Goat Path'];
/* front doors a short ride away, worked out the first time somebody rings */
function pzAddrs(K){if(K.addr)return K.addr;const s=K.s,main=new Set(mainRoads()),L=[],r=mulberry(77+K.nv);const near=BLDS.filter(B=>{const d=Math.hypot(B.x-s.x,B.z-s.z);return d>(K.nv?120:190)&&d<(K.nv?430:560)&&landOf(B.x,B.z)===landOf(s.x,s.z)&&/house|low|tall|chalet/.test(B.kind);});
  for(let t=0;t<900&&L.length<(K.nv?14:22);t++){const B=near[Math.floor(r()*near.length)];if(!B)break;const q=roadAt(B.x+Math.sin(B.rot)*(B.d/2+4),B.z+Math.cos(B.rot)*(B.d/2+4));if(!q||!q.r||!main.has(q.r))continue;const x=B.x+Math.sin(B.rot)*(B.d/2+1.1),z=B.z+Math.cos(B.rot)*(B.d/2+1.1);if(collideWorld(x,z,.45,q.y+1).hit||q.d>16||L.some(a=>Math.hypot(a.x-x,a.z-z)<38))continue;
    const S=K.nv?PZ_STREETN:PZ_STREET,n=1+Math.floor(r()*88)+(B.kind==='tall'?', flat '+(1+Math.floor(r()*9)):'')+' '+S[(L.length*5+Math.floor(r()*2))%S.length];const st=n.replace(/^(\d+)(, flat \d+)? (.*)$/,(m,a,f,q)=>(f?'Flat '+f.slice(7)+', ':'')+a+' '+q);const a={name:st,type:'address',x,z,y:surfaceH(x,z),yaw:B.rot+Math.PI};LOC_ON_NET.set(a,locate(x+Math.sin(B.rot)*3,z+Math.cos(B.rot)*3));L.push(a);}
  if(!L.length)L.push({...K.way,name:'the bench outside',yaw:0});return K.addr=L;}
const pzAddr=(K,n)=>{const L=pzAddrs(K);return L[n%L.length];};
/* out of the door with it: now it's a parcel */
function pzOutDoor(K,it,T){const S=pzOn(K),d=pzAddr(K,T.to);P.job={tier:PZ_TIER,cargo:'Hot pizza',dest:d,from:{name:K.name},at:'hand',going:true,left:300,time:300,cond:100,pay:0,shift:K.id,tk:T.i,it:it.id,lateTold:1,condTold:1,who:T.who};MSG.wasJob=P.job;MSG.wasAt='hand';MSG.way=null;K.run=P.job;SHF.hand=null;K.back=0;shiftDirty();
  if(!K.told){K.told=1;tell(K.job.pal,['That\'s '+T.who+' at '+d.name+'. It\'s on your GPS, with how hot it is. {e} by the bike straps it on.','Brake hard and the topping ends up on the lid.']);}void S;}
function pzRun(K){const j=P.job&&P.job.shift===K.id?P.job:null,S=pzOn(K);if(K.run&&K.run!==j){/* it's been dropped, cancelled or lost */const r=K.run;K.run=null;if(S&&!S.res.has(r.tk)){shiftDone(r.tk,0,0,0,true);const it=K.items.get(r.it);if(it)pzTouch(K,it,{pl:'x'});}K.back=200;}
  if(!j||!S)return;const it=K.items.get(j.it);if(!it){P.job=null;return;}const h=pzHeat(K,it,S.t);j.heat=h;j.left=(K.nv?205:300)*Math.log(Math.max(1,h)/45);j.say=heatWord(h)+' '+h+'%';MSG.wasAt=j.at;MSG.near=1;if(P.v>14&&!P.foot&&Math.abs(P.steer)>.9)j.cond=Math.max(0,j.cond-.02);
  if(h<9){toast('It\'s stone cold now','There\'s no point');P.job=null;}}
function pzArrive(K){const j=P.job,S=pzOn(K),it=K.items.get(j.it),T=pzTk(K,j.tk);const m=PARCELS.get('me');if(m){unhang(m);PARCELS.delete('me');}P.job=null;MSG.wasJob=null;K.run=null;K.back=240;if(!it||!T||!S)return;
  /* a rough ride: everything has slid to one side */
  if(j.cond<88){const k=(100-j.cond)/100*.13;it.tp=it.tp.map(([t,x,z])=>[t,pzq(clamp(x+k,-.16,.16)),z]);}
  const h=j.heat||50,r=pzJudge(K,it,T,(S.t-S.born[T.i])*.8,h),pay=pzPay(r.q),tip=pzTip(r.q,h,true);let s=r.say;if(j.cond<55)s='"Did you play football with it?"';else if(h>=66&&r.q>=60&&r.why!=='top')s=K.nv?'"Still steaming! In this weather!"':'"It\'s HOT! It\'s actually hot!"';
  if(shiftDone(T.i,j.cond<55?Math.min(r.q,45):r.q,pay,tip)){toast(starTxt(r.q)+'  '+T.who,s);note(K.name,heatWord(h)+' on arrival. £'+pay*SHIFT_X+(tip?' and a £'+tip*SHIFT_X+' tip':''));sfx('delivery-done',.5);}pzTouch(K,it,{pl:'x'});setWay(K.way);}

/* ---------- the customers ---------- */
const PZ_DOORP=[3.0,6.9],pzSlot=k=>[1.02-k*.72,.20];
function pzGuests(K,S,dt){const now=S?S.t:0;
  if(S)S.born.forEach((b,i)=>{if(b>now||K.guests.some(g=>g.T.i===i&&g.key===S.key)||S.res.has(i))return;const T=pzTk(K,i);if(!T||T.k==='d')return;let P_,yaw,sit=false;
    if(T.k==='c'){let k=0;while(K.guests.some(g=>g.slot===k&&g.st!=='out'))k++;k=Math.min(k,2);const e=pzSlot(k);P_=[PZ_DOORP,[3.0,4.1],[2.6,1.4],e];yaw=0;K.guests.push({T,key:S.key,slot:k,path:P_,yaw});}
    else{const[x,z,s]=PZ_TABLES[T.tb],e=[x+s*.80,z];P_=x>2?[PZ_DOORP,[3.0,3.6],[3.5,.9],e]:[PZ_DOORP,[3.0,4.0],[1.6,z>2.6?3.75:3.6],[x+s*1.2,z+(s<0?1.0:.9)],e];yaw=s<0?-Math.PI/2:Math.PI/2;sit=true;K.guests.push({T,key:S.key,slot:-1,path:P_,yaw,sit});}
    const g=K.guests[K.guests.length-1],r=mulberry(Math.floor(T.seed*1e6));g.p=look(r,{her:folkHer(T.who)});g.d=0;g.st='in';g.x=P_[0][0];g.z=P_[0][1];g.a=0;g.ph=0;g.hi=0;g.len=P_.slice(1).reduce((q,p,i)=>q+Math.hypot(p[0]-P_[i][0],p[1]-P_[i][1]),0);if(now-b>7){g.d=g.len;g.st='wait';}});
  for(const g of K.guests){const r=S&&S.key===g.key?S.res.get(g.T.i):S?null:{lost:true};
    if(g.st==='in'){g.d+=dt*1.45;g.ph+=dt*6.2;if(g.d>=g.len){g.d=g.len;g.st='wait';}if(r&&r.lost){g.st='out';}}
    else if(g.st==='wait'){if(r){g.st=g.T.k==='m'&&!r.lost?'eat':'go';g.w=g.st==='eat'?46:r.lost?.2:1.6;}}
    else if(g.st==='eat'||g.st==='go'){g.w-=dt;if(g.w<=0||!S){g.st='out';const it=[...K.items.values()].find(i=>i.pl==='t'&&i.tk===g.T.i);if(it&&S===pzOn(K)&&it.by===S.slot)pzTouch(K,it,{pl:'x'});}}
    else if(g.st==='out'){g.d-=dt*1.5;g.ph+=dt*6.4;if(g.d<=0)g.gone=true;}
    let d=g.d,i=1;for(;i<g.path.length-1;i++){const l=Math.hypot(g.path[i][0]-g.path[i-1][0],g.path[i][1]-g.path[i-1][1]);if(d<l)break;d-=l;}const a=g.path[i-1],b=g.path[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=clamp(d/l,0,1);g.x=lerp(a[0],b[0],t);g.z=lerp(a[1],b[1],t);const mv=g.st==='in'||g.st==='out',ya=mv?Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]))+(g.st==='out'?Math.PI:0):g.yaw;let e=ya-g.a;e=Math.atan2(Math.sin(e),Math.cos(e));g.a+=e*Math.min(1,dt*7);g.hi=Math.max(0,g.hi-dt);}
  if(K.guests.some(g=>g.gone))K.guests=K.guests.filter(g=>!g.gone);
  /* draw them, and the cook */
  const C=K.crowd;for(const k in C)C[k].count=0;for(const g of K.guests){const m=C[g.p.kind];if(!m||m.count>=8)continue;const mv=g.st==='in'||g.st==='out',sit=g.sit&&!mv,left=S?1-(now-(S.born[g.T.i]||0))/g.T.wait:1;g.p.phase=mv?g.ph:g.T.seed*6;putPerson(m,m.count++,g.p,g.x,sit?-.02:.03,g.z,g.a,mv?1:0,sit?g.st==='eat'?10:g.T.seed<.4?11:10.3:g.hi>0?2:mv?0:left<.35?1:0);}
  for(const k in C){C[k].instanceMatrix.needsUpdate=true;for(const n of['iTop','iLeg','iHair','iMisc','iVar'])C[k].geometry.attributes[n].needsUpdate=true;}}
/* the cook: at the till mostly, off to poke the fire or fuss with the shelves when it's quiet */
const PZ_ROUND=[[1.45,-1.95,Math.PI,9],[1.05,-3.9,0,5],[1.45,-1.95,Math.PI,8],[-1.0,-4.05,0,6]];
function pzCookWalk(K,S,dt){const c=K.vee,busy=!!S;c.w-=dt;if(c.st==='stand'){if(c.w<=0&&!busy||busy&&c.i!==0&&c.i!==2){c.i=busy?0:(c.i+1)%4;c.st='walk';}}
  const T=PZ_ROUND[c.i],mv=c.st==='walk';if(mv){const dx=T[0]-c.x,dz=T[1]-c.z,d=Math.hypot(dx,dz);if(d<.06){c.st='stand';c.w=T[3]+3*Math.random();}else{const s=Math.min(d,dt*1.15);c.x+=dx/d*s;c.z+=dz/d*s;c.ph+=dt*5.6;c.ya=Math.atan2(-dx,-dz);}}else c.ya=T[2];
  let e=c.ya-c.a;e=Math.atan2(Math.sin(e),Math.cos(e));c.a+=e*Math.min(1,dt*6);c.p.phase=mv?c.ph:1.7;const m=K.cookM;putPerson(m,0,c.p,c.x,.03,c.z,c.a,mv?1:0,mv?0:3);m.count=1;m.instanceMatrix.needsUpdate=true;m.geometry.attributes.iMisc.needsUpdate=true;}
/* whoever's waiting on their doorstep for a delivery of mine or a mate's */
function pzDoorstep(K){const want=new Map(),add=j=>{if(j&&j.shift===K.id&&j.dest&&Math.hypot(j.dest.x-bodyX(),j.dest.z-bodyZ())<260)want.set(j.dest.name,j);};add(P.job);for(const s of COOP.peers.values())add(s.job);K.steps=K.steps||new Map();
  for(const[n,g]of K.steps)if(!want.has(n)&&(g.userData.t-=.016)<0){scene.remove(g);K.steps.delete(n);}
  for(const[n,j]of want)if(!K.steps.has(n)){const g=new THREE.Group(),d=j.dest,r=mulberry(shiftHash(n));g.position.set(d.x,d.y,d.z);g.rotation.y=d.yaw+Math.PI;standing([look(r,{x:0,y:0,z:0,yaw:Math.PI,pose:2,size:1})],g,false);const p=new THREE.Mesh(new THREE.PlaneGeometry(5,5).rotateX(-Math.PI/2),poolMat);p.position.y=.06;p.renderOrder=2;g.add(p);g.userData.t=6;scene.add(g);K.steps.set(n,g);}}

/* ---------- where everything is drawn ---------- */
let _pzPl=null;function pzPlate(V){if(!V.plate){const g=_pzPl||(_pzPl=pzGeo(p=>{p.tube([0,.0,0],[0,.004,0],.10,.11,30,0xe8e6de);p.tube([0,.004,0],[0,.014,0],.11,.205,36,0xf6f4ee);p.tube([0,.0055,0],[0,.006,0],.13,.13,30,0xf0eee6,true);p.tube([0,.0142,0],[0,.0146,0],.205,.196,36,0xb03a2a);}));V.plate=new THREE.Mesh(g,pzTopMat());V.g.add(V.plate);}V.plate.visible=true;V.p.position.y=.0075;}
function pzBoxed(V,on){if(on&&!V.box){V.box=new THREE.Mesh(_kg.get('Hot pizza').geo,pzTopBox());V.g.add(V.box);}if(V.box)V.box.visible=on;V.p.visible=!on;}
let _pzBx=null;const pzTopBox=()=>{if(!_pzBx){_pzBx=PZ_FOODM({gl:0});const g=_kg.get('Hot pizza').geo;g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));}return _pzBx;};
const _pzw=new THREE.Vector3();
function pzPlace(K,S,dt){const sh=K.sh,t=S.t,me=pzOn(K);
  for(const it of K.items.values()){let V=K.views.get(it.id);if(it.pl==='x'){if(V){pzDrop(V);K.views.delete(it.id);}if(t-it.since>14)K.items.delete(it.id);continue;}
    if(!V){V=pzView();V.vr=it.ro;K.views.set(it.id,V);}const g=V.g;let par=K.inner,x=0,y=0,z=0,yaw=0,off=false,peel=false,eat=0;const c=it.pl;
    if(PZ_BENCH[c]!==undefined){x=PZ_BENCH[c];z=-1.35+PZ_CDEEP;y=PZ_TOP+(c==='C'||c==='D'?.0228:.001);yaw=Math.PI;}
    else if(PZ_SPOT[c]){[x,z]=PZ_SPOT[c];y=PZ_HEARTH+.006;}
    else if(PZ_RACK[c]){[x,z]=PZ_RACK[c];y=.901;}
    else if(c==='t'){const T=it.tk<90&&pzTk(K,it.tk),b=T&&T.k==='m'?PZ_TABLES[T.tb]:null;if(b){x=b[0]+b[2]*.22;z=b[1];y=.747;yaw=b[2]<0?-Math.PI/2:Math.PI/2;eat=clamp(Math.floor((t-it.since)/5.2)/8,0,1);}else off=true;}
    else if(c==='h'){const mine=me&&it.hold===me.slot,m=mine?null:shiftMates(K.job).find(q=>q.s.slot===it.hold),W=SHF.work;off=mine?!!(P.job&&P.job.it===it.id):!m||!!(m.st.job&&m.st.job.shift===K.id);
      if(mine&&W&&W.id==='O'){par=scene;const p=W.at(W.cu,.018,W.cw);x=p[0];y=p[1];z=p[2];yaw=sh.g.rotation.y;}else{par=mine?MYSELF&&MYSELF.walk.g:m&&m.m&&m.m.walk.g;x=0;y=it.box?it.box===1?1.155:1.175:1.13;z=it.box?-.60:-.78;peel=!it.box;if(!par)off=true;}}
    if(g.parent!==par&&par&&!off)par.add(g);g.visible=!off;if(off)continue;
    if(V.pl!==c){V.vp=V.pl&&par===K.inner?[g.position.x,g.position.y,g.position.z]:null;V.pl=c;V.mv=0;}
    /* going into the oven or on to the marble, it slides rather than jumps */
    if(PZ_SPOT[c]&&V.mv<1){V.mv=Math.min(1,V.mv+dt*3.4);const q=1-(1-V.mv)**2;z=lerp(-3.0,z,q);x=lerp(PZ_OV[0]+.1,x,q);y+=.02*(1-q);}
    g.position.set(x,y,z);let e=it.ro-V.vr;e=Math.atan2(Math.sin(e),Math.cos(e));V.vr+=e*Math.min(1,dt*(SHF.work&&SHF.work.held?30:9));g.rotation.set(0,yaw+V.vr,0);if(it.box===1)g.rotation.y=yaw;
    if(it.box===2)pzPlate(V);else if(V.plate){V.plate.visible=false;V.p.position.y=0;}pzBoxed(V,it.box===1);
    if(peel!==!!(V.peel&&V.peel.visible)){if(!V.peel){V.peel=new THREE.Mesh(pzToolMesh(K,'peel').geometry,pzToolMesh(K,'peel').material);V.g.add(V.peel);}V.peel.visible=peel;}if(peel){V.peel.rotation.y=-V.vr;V.peel.position.y=-.007;}
    if(it.box!==1)pzDraw(it,V,pzCook(it,t),eat);V.hot=it.out&&it.box!==1&&c!=='x'?pzHeat(K,it,t):0;if(PZ_SPOT[c])V.hot=pzMean(pzCook(it,t))>150?-1:0;}
  for(const[id,V]of K.views)if(!K.items.has(id)){pzDrop(V);K.views.delete(id);}}
/* wisps of steam off anything hot, and smoke off anything that's been forgotten */
function pzSteam(K,dt){if(!K.steam){K.steam=[];for(let i=0;i<14;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:poolT,transparent:true,depthWrite:false,opacity:0,fog:false}));s.visible=false;scene.add(s);K.steam.push({s,t:9});}}
  K.stT=(K.stT||0)-dt;if(K.stT<=0){K.stT=.16;const L=[...K.views.values()].filter(V=>V.g.visible&&(V.hot>40||V.hot<0));if(K.meal&&K.meal.at)L.push(K.meal.V);const V=L[Math.floor(Math.random()*L.length)],q=K.steam.find(q=>q.t>=1);if(V&&q&&(V.hot<0||Math.random()<.75)){V.g.getWorldPosition(_pzw);q.t=0;q.x=_pzw.x+(Math.random()-.5)*.2;q.y=_pzw.y+.03;q.z=_pzw.z+(Math.random()-.5)*.2;q.k=V.hot<0;q.s.material.color.setHex(q.k?0x2a2422:0xffffff);}}
  for(const q of K.steam){if(q.t>=1){q.s.visible=false;continue;}q.t+=dt/(q.k?1.9:1.5);const a=Math.sin(Math.min(1,q.t)*Math.PI);q.s.visible=true;q.s.position.set(q.x+Math.sin(q.t*4+q.x*9)*.02,q.y+q.t*(q.k?.55:.30),q.z);q.s.scale.setScalar(.12+q.t*(q.k?.34:.22));q.s.material.opacity=a*(q.k?.55:.085);}}
/* tickets on the rail, and the one you're working from propped up in front of you */
const PZ_TG=new THREE.PlaneGeometry(1,1);
function pzTickets(K,S,dt){const open=[];for(let i=0;i<S.born.length;i++)if(S.born[i]<=S.t&&!S.res.has(i))open.push(i);
  for(const[i,o]of K.tkt)if(!open.includes(i)||o.key!==S.key){K.inner.remove(o.m);o.m.material.map.dispose();o.m.material.dispose();if(o.p){K.inner.remove(o.p);}K.tkt.delete(i);}
  let k=0;for(const i of open){const T=shiftTicket(S,i);let o=K.tkt.get(i);if(!o){const c=document.createElement('canvas');c.width=300;c.height=390;const m=new THREE.Mesh(PZ_TG,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide,color:0xd6d0c4}));m.material.map.anisotropy=8;m.scale.set(.185,.24,1);m.rotation.y=Math.PI;K.inner.add(m);o={m,c,key:S.key,x:-.7,sig:''};o.m.position.set(-.7,1.835,-.55);K.tkt.set(i,o);}
    o.x=lerp(o.x,-1.05-k*.205,Math.min(1,dt*5));o.m.position.x=o.x;o.m.rotation.z=.02*Math.sin(i*2.7);k++;
    const it=[...K.items.values()].find(q=>q.tk===i&&q.pl!=='x'),left=1-(S.t-S.born[i])/T.wait,who=it?it.pl==='h'||'ABCD'.includes(it.pl)?it.by===(pzOn(K)?pzOn(K).slot:-1)?'You':(shiftMates(K.job).find(m=>m.s.slot===it.by)||{name:''}).name:PZ_SPOT[it.pl]?'In the oven':PZ_RACK[it.pl]?'On the shelf':'':'',sig=Math.ceil(left*24)+who;
    if(sig!==o.sig&&!(K.tkD>0)){o.sig=sig;K.tkD=.07;pzTicketDraw(o.c.getContext('2d'),300,390,T,{left,by:who});o.m.material.map.needsUpdate=true;}}
  for(const o of K.tkt.values())o.m.material.color.setScalar(lerp(.84,.60,FX.night.value));K.tkD=(K.tkD||0)-dt;
  /* the one in front of you */
  const W=SHF.work,on=W&&W.sh===K.sh&&'ABCD'.includes(W.id)?(q=>q&&q.tk<90?q.tk:(T=>T?T.i:-1)(pzNext(K)))(pzAt(K,W.id)):-1,o=K.tkt.get(on);if(!K.prop){K.prop=new THREE.Mesh(PZ_TG,new THREE.MeshBasicMaterial());K.prop.scale.set(.215,.28,1);K.prop.rotation.order='YXZ';K.inner.add(K.prop);}
  K.prop.visible=!!o;if(o){if(K.prop.material!==o.m.material)K.prop.material=o.m.material;const b='CD'.includes(W.id),[x,z]=pzB(W.id,b?-.36:-.655,b?.56:.735);K.prop.position.set(x,PZ_TOP+(b?.13:.190),z);K.prop.rotation.set(b?-.62:-.35,Math.PI-(b?-.18:-.26),0);}}
/* the slate by the shelf: how long's left, how it's going */
function pzClock(K,S){const t=K.clock,g=t.image.getContext('2d'),w=t.image.width,h=t.image.height,s=S?Math.ceil(Math.max(0,K.job.len-S.t))+'|'+S.res.size:'-';if(K.clk===s)return;K.clk=s;g.fillStyle='#1f2623';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f2b95a';g.font='italic 700 40px Georgia, serif';
  if(!S){g.fillText(K.nv?'Hands wanted':'Help wanted',w/2,72);g.fillStyle='#f3ecd8';g.font='700 26px Rubik, sans-serif';g.fillText('One shift, six minutes',w/2,132);g.fillText('Ask '+K.cook+' at the till',w/2,170);pzFlameTex(g,w/2,220,22,'#e8622a','#ffd15a');}
  else{const q=S===pzOn(K)?shiftSum(S):null,L=K.job.len-S.t;g.fillText(L>0?'Kitchen closes in':'Last orders',w/2,46);g.fillStyle=L<40?'#ff9a6a':'#f3ecd8';g.font='800 78px Rubik, sans-serif';g.fillText(L>0?fmtTime(L):'0:00',w/2,118);g.font='700 28px Rubik, sans-serif';g.fillStyle='#d8dccf';g.fillText((q?q.n+' served  ·  £'+q.pay:S.res.size+' served')+(q&&q.lost?'  ·  '+q.lost+' lost':''),w/2,190);if(q&&q.n){g.fillStyle='#f2b95a';g.font='700 34px Rubik, sans-serif';g.fillText(starTxt(q.q),w/2,230);}}
  t.needsUpdate=true;}
function pzBest(K){const t=K.best;if(!t)return;const g=t.image.getContext('2d'),w=t.image.width,h=t.image.height,L=shiftBoard(K.id);g.fillStyle='#1f2623';g.fillRect(0,0,w,h);g.textBaseline='middle';g.textAlign='center';g.fillStyle='#f2b95a';g.font='italic 700 38px Georgia, serif';g.fillText('Best shifts',w/2,42);const H=[[K.lad,K.nv?148:141],[K.cook+'\'s mum',K.nv?121:117],['A man called Clive',38]].map(r=>[...r,false]);
  [...L,...H].sort((a,b)=>b[1]-a[1]).slice(0,5).forEach(([n,v,me],i)=>{const y=92+i*42;g.fillStyle=me?'#ffb347':i<3?'#f3ecd8':'#b8c0b4';g.font=(me?'800 ':'600 ')+'27px Rubik, sans-serif';g.textAlign='left';g.fillText((i+1)+'. '+n,30,y);g.textAlign='right';g.fillText('£'+v,w-30,y);});t.needsUpdate=true;}

/* ---------- every frame, when you're near ---------- */
function pzTick(K,dt,live){const sh=K.sh,me=pzOn(K),S=pzShift(K);K.t+=dt;
  if(!K.vee){K.crowd={};for(const k of['casual','coat','hood']){K.crowd[k]=crowd(BODY[k],pplInMat,8);K.inner.add(K.crowd[k]);}K.cookM=crowd(BODY.staff,pplInMat,1);K.inner.add(K.cookM);const v=K.nv;K.vee={x:1.45,z:-1.95,a:Math.PI,ya:Math.PI,st:'stand',i:0,w:6,ph:0,p:{kind:'staff',top:v?0x3d5a6a:0xb03a26,leg:0x2a2c34,hair:v?0xc9c4bd:0x2a1c18,skin:v?.10:.42,size:v?.97:.94,phase:1.7,va:v?{x:7,y:0,z:1,w:1.06,s:.96}:{x:4,y:0,z:4,w:.96,s:.965}}};pzBest(K);K.job.board=()=>pzBest(K);}
  if(!S){if(K.items.size||K.tkt.size){for(const V of K.views.values())pzDrop(V);K.views.clear();K.items.clear();K.q.length=0;for(const o of K.tkt.values()){K.inner.remove(o.m);o.m.material.map.dispose();o.m.material.dispose();}K.tkt.clear();if(K.prop)K.prop.visible=false;}}
  if(me&&live)pzMind(K,me,dt);
  pzDoorstep(K);
  const d=Math.hypot(sh.x-bodyX(),sh.z-bodyZ());K.scoot.visible=!(K.out>0);if(K.out>0)K.out-=dt;
  const inn=P.inside===sh;K.spot=live&&(inn||P.job)?pzSpot(K):null;
  if(d>60)return;
  /* the fire breathes */
  {const t=FX.time.value,f=.86+.10*Math.sin(t*7.3)+.07*Math.sin(t*13.1+1.7)+.05*Math.sin(t*23.7);K.glow.color.setScalar(.90+.14*(f-.86)*3);K.fireL.w=1.05*f;}
  if(!inn&&d>34&&!S)return;
  pzGuests(K,S,dt);pzCookWalk(K,S,dt);if(S){pzPlace(K,S,dt);pzTickets(K,S,dt);}pzSteam(K,dt);K.clkT=(K.clkT||0)-dt;if(K.clkT<0){K.clkT=.25;pzClock(K,S);}
  if(K.meal){const M=K.meal,V=M.V;if(!inn){pzMealGone(K);pzSay(K,'"That plate\'s one of mine!"');}else{if(!M.at){if(MYSELF&&V.g.parent!==MYSELF.walk.g)MYSELF.walk.g.add(V.g);V.g.position.set(0,1.175,-.60);V.g.rotation.set(0,0,0);}else if(!CINE.sit){pzMealGone(K);}if(K.meal)pzDraw(M.it,V,M.it.ck,M.eat/8);}}
  /* a word as you come in */
  if(inn&&live){if(!K.inside){K.inside=true;if(!S&&K.t-K.said>60){K.said=K.t;AMB.later.push([1.4,()=>{if(P.inside===sh&&!pzShift(K))pzSay(K,pick(K.hello));}]);if(!K.nv&&!SFX['staff-pizza'])AMB.later.push([.8,()=>{if(P.inside===sh){const[x,z]=toWorld(sh,1.45,-1.95);sayAt('staff-cafe',x,sh.y+1.6,z,1.6);}}]);}}}else K.inside=false;}
/* what the kitchen does by itself, and what I have to keep an eye on */
function pzMind(K,S,dt){const h=pzMine(K);
  SHF.hand=P.job?null:h?{k:h.box===1?'bx':h.box===2?'pl':'pe',d:h.id}:null;pzRun(K);
  if(h&&h.box===1&&!P.job&&P.foot&&!P.inside){const T=h.tk<90&&pzTk(K,h.tk);if(T&&T.k==='d'&&!S.res.has(T.i))pzOutDoor(K,h,T);}
  if(P.inside===K.sh)K.back=0;else if(K.back>0)K.back-=dt;
  K.mT=(K.mT||0)-dt;if(K.mT>0)return;K.mT=.4;
  /* two of us put one down in the same place: the later one moves over */
  const seen={};for(const it of [...K.items.values()].sort((a,b)=>a.id<b.id?-1:1)){if('ht'.includes(it.pl)||it.pl==='x')continue;if(seen[it.pl]&&it.by===S.slot){const f=pzFree(K,'AB'.includes(it.pl)?'AB':PZ_SPOT[it.pl]?'123':'CD'.includes(it.pl)?'CD':'FGH')[0];if(PZ_SPOT[it.pl])it.ck=pzCook(it,S.t);pzTouch(K,it,f?{pl:f,since:S.t}:{pl:'h',hold:S.slot});}seen[it.pl]=1;}
  /* a ticket's gone but its pizza hasn't: give it to somebody else who wants one */
  for(const it of K.items.values())if(it.by===S.slot&&!'tx'.includes(it.pl)&&(it.tk>=90||S.res.has(it.tk))){const T=pzNext(K);if(T&&!it.box&&!(P.job&&P.job.it===it.id))pzTouch(K,it,{tk:T.i});}
  if(!iLead())return;const crew=myCrew(),slots=new Set([S.slot,...crew.map(m=>m.s.slot)]);
  /* dropped by somebody who's gone home */
  for(const it of K.items.values())if(it.pl==='h'&&!slots.has(it.hold)){const f=it.box?pzFree(K,'FGH')[0]:pzFree(K,it.out?'CD':'AB')[0];pzTouch(K,it,f?{pl:f}:{pl:'x'});}
  /* nobody in the kitchen: the cook keeps an eye on the oven */
  const c=K.sh,inn=P.inside===c||crew.some(m=>m.st.foot&&Math.hypot(m.st.fx-c.x,m.st.fz-c.z)<8.4);
  if(!inn)for(const s of'123'){const it=pzAt(K,s);if(!it)continue;const ck=pzCook(it,S.t),f=pzFree(K,'CD')[0];if(pzMean(ck)>94&&f)pzTouch(K,it,{ck:ck.map(q=>Math.round(q/3)*3),pl:f,since:S.t,out:S.t});}
  /* the lad takes anything that's been on the delivery shelf a while */
  if(!(K.out>0))for(const s of'FGH'){const it=pzAt(K,s);if(!it||S.t-it.since<(crew.length?45:14))continue;const T=it.tk<90&&pzTk(K,it.tk);if(!T||S.res.has(T.i)||T.k!=='d')continue;const j=pzJudge(K,it,T,S.t-S.born[T.i],Math.max(20,pzHeat(K,it,S.t)-34));K.out=38;shiftDone(T.i,j.q,pzPay(j.q),pzTip(j.q,30,true));pzTouch(K,it,{pl:'x'});note(K.name,K.lad+' has taken '+T.who+'\'s. '+starTxt(j.q)+' and barely warm');break;}}

/* ---------- the job ---------- */
PALS.vee={name:'Vee',sub:'Vesuvia\'s',col:'#c8452a',i:'V',opts:()=>pzChat(PZK[0])};PALS.otti={name:'Otti',sub:'Otti\'s Oven',col:'#3d6a7a',i:'O',opts:()=>pzChat(PZK[1])};
for(const p of['vee','otti']){MSG.th[p]=[];MSG.opt[p]=[];MSG.q[p]=[];MSG.un[p]=0;}
function pzChat(K){const p=K.job.pal;return[['Where are you?',()=>{setWay(K.way);tell(p,[K.nv?'In Varnholt, by the Market Hall. There is a chimney. It is on your GPS.':'Round the side of the shopping centre in Aldbury. Follow your nose. It\'s on your GPS.']);}],['How does it work?',()=>tell(p,['Tickets on the rail. Point at things and click: dough, sauce, cheese, whatever they\'ve asked for. {e} picks it up and puts it down.','The fire\'s on the left, so turn it halfway. Golden\'s what you want. Then cut it, box it, and get it to whoever\'s waiting.','Two of you is better. One cooks, one rides, or both get in each other\'s way.'])]];}
/* the first time, once you've a delivery or two behind you and you're in the area */
function pzInvite(K){if(MSG.told[K.id]||MSG.step!==9||!P.done||P.job||SHF.on||MSG.q.dispatch.length||Math.hypot(K.s.x-bodyX(),K.s.z-bodyZ())>(K.nv?1500:2600))return;told(K.id);tell(K.job.pal,K.text,[['On my way',()=>{setWay(K.way);tell(K.job.pal,[K.nv?'Good. It is on your GPS. Wipe your boots.':'Lovely. It\'s on your GPS. Bring an appetite.']);},'pz'],['Maybe later',()=>tell(K.job.pal,[K.nv?'The oven is always lit.':'Door\'s always open. Well, it\'s swung back against the wall.']),'pz']]);}
let _pzI=8;
addJob({len:360,more:110,pay:'£800 to £2,000',
  ticket(i,r){return pzTicket(this.K,i,r);},
  /* calm: an ordinary shift, with half as long again between tickets. Whoever started it decides, by the first letter of its key */
  calm(){return !!SHF.on&&SHF.on.key[0]==='0';},gap(i,crew){return[0,60,56,52,49,46,43,40][Math.min(7,i)]*(crew>1?.64:1)*(this.calm()?1.65:1);},
  near(){const K=this.K;if(!K.sh)return false;if(K===PZK[0]&&(_pzI-=.016)<0){_pzI=5;for(const q of PZK)if(q.s)pzInvite(q);}return K.sh.room.done&&(SHF.on&&SHF.on.job===this||Math.abs(K.s.x-bodyX())<110&&Math.abs(K.s.z-bodyZ())<110||K.meal);},
  far(){const K=this.K;K.inside=false;K.spot=null;if(K.steps){for(const g of K.steps.values())scene.remove(g);K.steps.clear();}for(const q of K.steam||[]){q.t=9;q.s.visible=false;}},
  at(){return this.K.s;},way(){return this.K.way;},
  /* in the shop or just outside it, out on a delivery, or on the way back from one */
  home(){const K=this.K,out=P.job&&P.job.shift===K.id;if(P.inside)return P.inside===K.sh;if(aboard()>=0)return false;const d=Math.hypot(K.s.x-bodyX(),K.s.z-bodyZ());return d<15||(out||K.back>0)&&d<3000;},
  tick(dt,live){pzTick(this.K,dt,live);},
  prompt(pr){const K=this.K,W=SHF.work,inn=P.inside===K.sh;if(W&&W.sh===K.sh){const k=W.id;return k==='O'?pzOvenHint(K,W):k==='A'||k==='B'?pzHint(K,pzAt(K,k),W):pzBoardHint(K,k);}
    if(K.meal&&K.meal.at&&CINE.sit)return'E: Have a slice';if(K.spot)return K.spot[0];return inn?'':undefined;},
  use(){const K=this.K,W=SHF.work;if(W&&W.sh===K.sh){if(W.t<.25)return true;const k=W.id;k==='O'?pzOvenUse(K):k==='A'||k==='B'?pzBenchUse(K,k):pzBoardUse(K,k);return true;}
    if(K.meal&&K.meal.at&&CINE.sit){pzBite(K);return true;}if(K.spot){const f=K.spot[1];K.spot=null;f();return true;}return false;},
  start(joined){const K=this.K;if(!joined)K.items.clear();K.q.length=0;K.tag=Math.floor(Math.random()*1296).toString(36).padStart(2,'0');K.n=0;K.run=null;K.back=0;K.out=0;K.told=0;pzMealGone(K);pzSay(K,joined?K.nv?'"Another one. Good. Do not bump."':'"Two of you! Budge up, plenty of marble."':K.start);},
  stop(why,R){const K=this.K;K.run=null;K.back=0;SHF.hand=null;
    if(why==='left'){note(K.name,'Your shift\'s over. '+K.cook+' has hung your apron up');return;}
    const inn=P.inside===K.sh,bits=[{label:starTxt(R.q)+'  '+(R.q>=88?'Superb':R.q>=72?'Very good':R.q>=55?'Decent':R.n?'Room to improve':'Oh dear'),sub:pick(R.q>=55?K.end:K.poor),act:closeBoard},{label:R.n+(R.n===1?' pizza':' pizzas')+' out',sub:(R.lost?R.lost+' gave up waiting':'Nobody left hungry')+(R.top?'. Best one: '+R.top.n+' for '+R.top.who:''),act:closeBoard},{label:R.best?'Your best shift yet':'Takings',sub:'£'+(R.pay-R.tip)+' and £'+R.tip+' in tips',price:'£'+R.pay,act:closeBoard}];
    if(inn&&!phoneOpen&&why==='done')openMenu('That\'s the shift done',bits);else note(K.name,'Shift done: '+starTxt(R.q)+', '+R.n+' out, £'+R.pay);},
  quit(T){return{q:0,pay:0};},
  /* they'll wait if it's nearly there: on its way, or boxed and in somebody's hands */
  hold(T){const K=this.K,S=SHF.on,over=S.t-S.born[T.i]-T.wait;for(const it of K.items.values())if(it.tk===T.i&&!'xt'.includes(it.pl)&&(it.box||it.out))return over<(T.k==='d'?240:35);return false;},
  fresh(T){const K=this.K;if(P.inside!==K.sh&&!(P.job&&P.job.shift))return;if(P.inside===K.sh){pzDing(K);sfx('ticket-print',.35);}if(T.k==='d')note(K.name,'Phone order: '+T.n+' for '+T.who);else if(!SHF.work&&!K.spot&&T.i<3)toast(K.cook,'"'+T.who+(T.k==='m'?', table '+(T.tb+1):'')+'. '+T.n+'!"');},
  mateDid(T,r,name){const K=this.K;if(r.lost){note(K.name,T.who+' gave up and went home');return;}note(K.name,name+(T.k==='d'?' got '+T.who+'\'s there: ':' served '+T.who+': ')+starTxt(r.q));pzHappy(K,T,r.q);},
  out(){return pzOut(this.K);},heard(s,str){pzHeard(this.K,str);},
  /* their hands, on the same bit of marble as they see them */
  mateHands(m,s){const K=this.K,k=s.hands.id,O=k==='O',x=O?PZ_OV[0]:PZ_BENCH[k];if(x===undefined)return null;const c=O?1:-1,z=O?-2.99:-1.35,p=(u,h,w)=>{const[a,b]=toWorld(K.sh,x+c*u,z-c*w);const dx=a-m.fx,dz=b-m.fz,q=m.fyaw;return[dx*Math.cos(q)-dz*Math.sin(q),h,dx*Math.sin(q)+dz*Math.cos(q)];},u=s.hands.u,w=s.hands.w,y=O?1.06:PZ_TOP+.07;return O?[p(u*.4-.05,y,.02),p(u*.3+.08,y+.04,-.12)]:k==='A'||k==='B'?[p(Math.min(-.12,-Math.abs(u)),y,s.hands.held?2*PZ_CDEEP-w:.2),p(u,y+(s.hands.held?0:.04),w)]:[p(-.16,y,.2),p(u,y+.05,w)];},
  jobOut(j){return[j.dest?pzAddrs(this.K).indexOf(j.dest):0,Math.round(j.heat||0),Math.round(j.cond),['hand','bike'].indexOf(j.at),j.tk,j.it];},
  jobIn(a){const K=this.K,L=pzAddrs(K),h=Math.round(num(a[1],0,100,0));return{tier:PZ_TIER,cargo:'Hot pizza',dest:L[Math.round(num(a[0],0,L.length-1,0))],from:{name:K.name},left:Math.round((K.nv?205:300)*Math.log(Math.max(1,h)/45)),say:heatWord(h)+' '+h+'%',cond:num(a[2],0,100,100),pay:0,at:a[3]===1?'bike':'hand',tk:Math.round(num(a[4],0,90,90)),it:String(a[5]||'').slice(0,3)};}},
 {id:'pizza',K:PZK[0],pal:'vee',who:'Vee',name:'Pizza cook at Vesuvia\'s',what:'Aldbury. Dough, sauce, fire, and a run out on the bike'},
 {id:'pizza-nv',K:PZK[1],pal:'otti',who:'Otti',name:'Pizza cook at Otti\'s Oven',what:'Varnholt. Mountain cheese, a hot oven and a cold ride'});
for(const K of PZK)K.job=shiftJob(K.id);
