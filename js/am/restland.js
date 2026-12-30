/* ---------- picnic and rest areas: where they are ----------
   Lay-bys beside the long roads, in all six countries. This is the light half, always loaded: the list, the level ground under each one, and how
   high it is where you're standing. What stands on them is js/rests.js. It comes after every plot and before anything grows (that waits for you to come near), throws no dice, and
   only adds to PADS, YARDS and the plots that are taken, so nothing that was here before has moved.
     S.fuel       one with pumps and a shop instead of tables and a view
     RESTS        {k,name,land,r (its road),s (metres along it),e (1: on the left going up the road, -1: coming back),big,x,z,Y,th,W,LB,LT,PD}
     RS.at(x,z)   {S,u,v,y,p}: u metres along the lay-by the way the traffic beside it goes, v metres out from the edge of the road
     RS.w(S,u)    how wide the tarmac is there
     RS.on(x,z)   on the tarmac or the grass of one
     RS.up(S,u,v) that spot in the world
   A site's own space has x along the road (the way you're going), z towards the road, y 0 on the picnic ground. The tarmac ends at z=8.
   To add one: a line at the END of RSLIST with its road's name and a point on the road (metres), where it's near enough level for 100 m
   and there's nothing within 30 m of it. tag goes on the sign, note on the board. */
const RSLIST=[
  /* key, name, country, road, x, z, side, then what it has */
  ['ducks','Two Ducks','aldmoor','A5',23230,-18251,1,{sp:'ducks',car:1,note:'There are four ducks. The sign was painted early. The pond is a foot deep and has been fallen into by eleven people, nine of them on purpose.'}],
  ['roll','The Rolling Roll','aldmoor','A5',23452,-19714,-1,{sp:'van',note:'Last hot roll before the tunnel, or the first one after it. It depends on your day. Please don\'t feed the lorry drivers, they\'re on a diet.'}],
  ['oakend','Halfway Oak','aldmoor','A8',4797,-9771,-1,{sp:'dog',car:1,note:'Halfway between two places that argued for years about which of them it was halfway from. The oak has not commented.'}],
  ['longfield','Long Field','aldmoor','A8',29113,-13716,1,{car:2,note:'It is a long field. On a clear day you can see the hills of Dalmalio, and they can see you.'}],
  ['elbow','Gull\'s Elbow','aldmoor','A14 Sea Lane',27832,-5096,-1,{sp:'scope',fence:1,note:'The gulls here can open a sandwich box. They can also open a pannier, a jacket and, on one occasion, a car.'}],
  ['edgeend','Edge End','aldmoor','A13 Old Edge Road',12360,-12720,1,{sp:'scope',fence:1,note:'This is where Hollin Edge stops. So should you. Hang on to your hat, your map and anything beginning with P.'}],
  ['rotwand','Rotwandblick','norvale','N1',22184,-24215,1,{car:1,note:'The red wall is on the right. It is red for eleven minutes each evening. The rest of the time it is a wall.'}],
  ['murmel','Murmelrast','norvale','N2',19838,-30661,-1,{fence:1,note:'Marmots live under the third bench. They whistle when somebody unwraps cheese. This is a warning to other marmots.'}],
  ['letzte','Letzte Bank','norvale','N5',29357,-29152,-1,{note:'The last bench in Norvale. After this come Altanuur, the wind, and benches of a different sort. Sit while you can.'}],
  ['gabbiano','Riposo del Gabbiano','dalmalio','D2',35355,-4623,-1,{sp:'scope',fence:1,car:1,note:'Built for looking at the sea. The sea has been informed. Lunch is from noon until lunch is finished.'}],
  ['tardi','Sosta di Zia Tarda','dalmalio','D3',39290,-15453,1,{sp:'van',fence:1,note:'Named after Aunt Tarda, who stopped here for five minutes in the spring of 1961 and went home in the autumn.'}],
  ['ultima','Ultima Ombra','dalmalio','D5',35914,-16634,1,{fence:1,note:'The last shade. North of here the trees give up, then the houses, then the shops. Fill your bottle at the fountain.'}],
  ['longshade','The Long Shade','tortanya','Long Look Road',-7457,-9573,1,{sp:'scope',car:1,note:'If something large is already sitting in the shade, it was here first. Wait. It has nowhere to be, and now neither have you.'}],
  ['kettletree','Kettle Tree','tortanya','Kiroto Road',-5112,-6271,-1,{note:'Somebody hung a kettle in the tree so it could be found again. Nobody has found it. It is a very good tree.'}],
  ['leaning','The Leaning Post','altanuur','AN2',32344,-28570,-1,{note:'The wind here has been blowing the same way for a thousand years. If you feel upright, you are leaning.'}],
  ['sister','Sister Well','altanuur','AN1',44526,-28422,1,{note:'Dug by two sisters who were not speaking. That is why there are two handles and one bucket.'}],
  ['farkettle','The Far Kettle','altanuur','AN1',50930,-30551,1,{car:1,note:'The kettle is on. It has been on since the road was built. If it is empty, that was you, and you know what to do.'}],
  ['fivemore','Pavilion of Five More Minutes','yunhai','Y1',61950,-30653,1,{car:1,note:'Guests may stay for five more minutes. This has been so for three hundred years, and some of them are still here.'}],
  ['sorefeet','Pavilion of Sore Feet','yunhai','Y3',68164,-32589,-1,{note:'Built by a grateful official who walked up from the plain in new shoes. The shoes are buried under the maple.'}],
  ['farshore','Pavilion of the Far Shore','yunhai','Y2',70424,-23345,-1,{sp:'scope',fence:1,note:'From here you can see the lake, and people at the lake who can see you having a longer lunch than they are.'}],
  /* petrol either side of the tunnel, each on the side of whoever's about to go through it. fuel: the name over the door */
  ['lastdrop','The Last Drop','aldmoor','A5',23321,-18924,1,{fuel:'The Last Drop'}],
  ['volltank','Zum Vollen Tank','norvale','N1',22642,-23829,-1,{fuel:'Zum Vollen Tank'}],
  /* and where it was a long way between pumps. In pairs on the big roads, a little apart, since you can't get across and only one of these can own a bit of ground */
  ['m1eu','The Second Wind','aldmoor','A8',28625,-13667,1,{fuel:'The Second Wind'}],
  ['m1ed','The Other Second Wind','aldmoor','A8',28904,-13695,-1,{fuel:'The Other Second Wind'}],
  ['m1wu','Halfway Decent','aldmoor','A8',2149,-9445,1,{fuel:'Halfway Decent'}],
  ['m1wd','Halfway Back','aldmoor','A8',1809,-9433,-1,{fuel:'Halfway Back'}],
  ['a2u','Pump and Circumstance','aldmoor','A2',11467,-6254,1,{fuel:'Pump and Circumstance'}],
  ['a2d','The Full Tank','aldmoor','A2',10974,-6174,-1,{fuel:'The Full Tank'}],
  ['a7','Larch Road Garage','aldmoor','A7 Larch Road',20544,-10246,-1,{fuel:'Larch Road Garage'}],
  ['a4','The Top of the Moor','aldmoor','A4 Moor Road',5069,-11713,1,{fuel:'The Top of the Moor'}],
  ['a1','Salt and Petrol','aldmoor','A1 Coast Road',21839,-5275,1,{fuel:'Salt and Petrol'}],
  ['s1u','Pieno Uno','dalmalio','D1',37385,-11292,1,{fuel:'Pieno Uno'}],
  ['s1d','Pieno Due','dalmalio','D1',37116,-11665,-1,{fuel:'Pieno Due'}],
  ['s1c','Il Pieno, Grazie','dalmalio','D1',43504,-8891,-1,{fuel:'Il Pieno, Grazie'}],
  ['s2w','Ultima Goccia','dalmalio','D2',31708,-10056,1,{fuel:'Ultima Goccia'}],
  /* the D1 and the D4: somewhere to eat, and pumps on both sides */
  ['s1w1','Pieno Tre','dalmalio','D1',31950,-13994,1,{fuel:'Pieno Tre'}],
  ['s1w2','Pieno Quattro','dalmalio','D1',32190,-14016,-1,{fuel:'Pieno Quattro'}],
  ['s1e1','Benzina con Vista','dalmalio','D1',39881,-10286,1,{fuel:'Benzina con Vista'}],
  ['s1e2','Benzina senza Vista','dalmalio','D1',40089,-10316,-1,{fuel:'Benzina senza Vista'}],
  ['s4u','Da Gino','dalmalio','D4',38408,-8914,1,{fuel:'Da Gino'}],
  ['s4d','Dal Fratello di Gino','dalmalio','D4',38365,-9120,-1,{fuel:'Dal Fratello di Gino'}],
  ['pini','I Tre Pini','dalmalio','D1',34441,-13816,1,{sp:'scope',fence:1,note:'There were three pines. One fell over in 1974, and nobody has had the heart to tell the sign. Please mind the gap.'}],
  ['nonno','Il Pisolino','dalmalio','D1',35195,-13448,-1,{sp:'van',car:1,note:'It means the little nap. Set an alarm. The man on the end bench did not, and he was only stopping for a coffee.'}],
  ['briciole','Le Briciole','dalmalio','D1',42887,-9243,1,{fence:1,note:'The crumbs. The sparrows here are very well organised. Do not make eye contact with the one on the bin. He is the manager.'}],
  ['cestino','Il Cestino','dalmalio','D4',38035,-12425,-1,{sp:'scope',fence:1,note:'You are nearly at the airport, or nearly at Vignola. Either way there is time for a sandwich. There is always time for a sandwich.'}],
  /* bay: only somewhere to leave the bikes, with a path from it (js/sledbay.js) */
  ['sledbay','Abendrot Sled Dogs','norvale','Abendrot Lane',22880,-27695,-1,{bay:1,W:4.6,LB:12,LT:8,PW:0,PD:0,zE:0}],
  ['grappolo','Il Grappolo','dalmalio','D4',37765,-14324,1,{car:1,note:'All the grapes on the other side of the fence belong to somebody. All the figs on this side belong to whoever is tall enough.'}]];
const RESTS=[],RS={C:new Map(),K:64,key:(a,b)=>(a+2000)*8192+b+4096,
  w(S,u){const a=Math.abs(u);if(a>=S.LB+S.LT)return 0;return S.W*(a<=S.LB?1:smooth(S.LB+S.LT,S.LB,a));},
  /* the road's own line beside it: height and heading at u */
  ln(S,u){const p=roadPointAt(S.r,S.s+S.e*u);return{x:p.x,y:p.y,z:p.z,tx:p.tx*S.e,tz:p.tz*S.e};},
  up(S,u,v){const p=RS.ln(S,u),o=S.half+v;return{x:p.x+p.tz*o,z:p.z-p.tx*o,y:p.y,tx:p.tx,tz:p.tz};},
  loc(S,x,z){const dx=x-S.x,dz=z-S.z,c=Math.cos(S.th),s=Math.sin(S.th);return[dx*c-dz*s,dx*s+dz*c];},
  W(S,x,z){const c=Math.cos(S.th),s=Math.sin(S.th);return[S.x+x*c+z*s,S.z-x*s+z*c];},
  near(x,z){return RS.C.get(RS.key(Math.floor(x/RS.K),Math.floor(z/RS.K)))||null;},
  at(x,z){const S=RS.near(x,z);if(!S)return null;let b=null,bd=1e12;const P_=S.L;for(let i=1;i<P_.length;i++){const a=P_[i-1],c=P_[i],dx=c.x-a.x,dz=c.z-a.z,l=dx*dx+dz*dz,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/l,0,1),ex=x-a.x-t*dx,ez=z-a.z-t*dz,d=ex*ex+ez*ez;if(d<bd){bd=d;b=[i,t,ex*a.tz-ez*a.tx];}}
    const a=P_[b[0]-1],c=P_[b[0]];return{S,u:lerp(a.u,c.u,b[1]),v:(b[2]<0?-1:1)*Math.sqrt(bd)-S.half,y:lerp(a.y,c.y,b[1])};},
  /* how high you stand: on the tarmac, on the grass behind it, on a step or a floor. null: nothing of ours there */
  h(x,z){const q=RS.at(x,z);if(!q)return null;const{S,u,v}=q;if(v<-.3||Math.abs(u)>=S.LB+S.LT)return null;const w=RS.w(S,u);if(v<=w)return q.y+.03+.05*clamp((v+.3)/.8,0,1);
    if(Math.abs(u)>S.PW||v>S.W+S.zE+S.PD)return null;const[lx,lz]=RS.loc(S,x,z);
    for(const f of S.floors)if(f.r?Math.hypot(lx-f.x,lz-f.z)<f.r:Math.abs(lx-f.x)<f.hw&&Math.abs(lz-f.z)<f.hd)return S.Y+f.y;
    return RS.gy(S,q.y,v);},
  /* the grass: level, but starting from the height of the tarmac beside it */
  gy(S,ry,v){return lerp(ry+.10,S.Y,smooth(S.W,S.W+5,v));}};
for(const[k,name,land,rn,x,z,e,o]of RSLIST){if(land!=='aldmoor'&&!LANDS[land])continue;
  /* the stretch of that road nearest to the point: names are shared by several */
  let r=null,s=0,bd=40;for(const q of ROADS){if(q.name!==rn||q.tunnel)continue;for(let i=1;i<q.n;i++){const a=q.pts[i-1],b=q.pts[i];if(Math.abs(a.x-x)>60||Math.abs(a.z-z)>60)continue;const d=segDist(x,z,[a.x,a.z],[b.x,b.z]);if(d.d<bd){bd=d.d;r=q;s=lerp(a.s,b.s,d.t);}}}
  if(!r)continue;const big=r.cls==='motorway'||r.cls==='dual',S=Object.assign({k,name,land,r,s,e,big,half:r.half,W:big?8:6.4,LB:big?25:18,LT:big?44:20,PW:18,PD:11,zE:8,floors:[],sp:''},o);
  /* a filling station: tarmac all the way back to the shop door */if(S.fuel){S.PW=27;S.PD=8.4;S.LB=28;}
  S.L=[];for(let u=-S.LB-S.LT-4;u<=S.LB+S.LT+4.1;u+=4)S.L.push({u,...RS.ln(S,u)});
  const c=RS.up(S,0,S.W+S.zE);S.th=Math.atan2(-c.tz,c.tx);S.x=c.x;S.z=c.z;S.Y=RS.ln(S,0).y+.10;RESTS.push(S);
  for(let a=Math.floor((S.x-90)/RS.K);a<=Math.floor((S.x+90)/RS.K);a++)for(let b=Math.floor((S.z-90)/RS.K);b<=Math.floor((S.z+90)/RS.K);b++)RS.C.set(RS.key(a,b),S);
  /* level ground, a round pad at a time: along the lay-by first, then the grass behind it */
  for(let u=-S.LB-S.LT+4;u<=S.LB+S.LT-4;u+=9){const q=RS.up(S,u,Math.max(1.5,RS.w(S,u)*.6));addPad(q.x,q.z,5.5,q.y-.26);YARDS.push({x:q.x,z:q.z,r:1,rest:1});plotTake(q.x,q.z,7);}
  if(S.bay)continue;
  let lo=1e9;for(const u of[-S.PW,0,S.PW])lo=Math.min(lo,RS.ln(S,u).y);S.gh=lo-.18;
  if(S.fuel){for(const z of[3,-4])for(let x=-24;x<=24;x+=12){const[a,b]=RS.W(S,x,z);addPad(a,b,10.5,S.gh);plotTake(a,b,12);YARDS.push({x:a,z:b,r:2,rest:1});}
    const[a,b]=RS.W(S,0,-15.5),ox=Math.sin(S.th),oz=Math.cos(S.th),q=RS.up(S,0,S.W*.4);addPad(a,b,SHW*.75,S.Y-.04);plotTake(a,b,15);
    const loc=S.loc_={name:S.fuel,type:'services',town:true,pumpsInFront:true,land,x:q.x,z:q.z,y:S.Y,yaw:Math.atan2(-ox,-oz),tx:q.tx,tz:q.tz,p:{tx:q.tx,tz:q.tz}};LOCS.push(loc);addShell(a,b,ox,oz,'cafe',loc,S.fuel,S.Y);
    for(const x of[-7,7]){const[c,d]=RS.W(S,x,1.4);pumpSet(c,d,S.Y-.06,ox,oz,loc);}continue;}
  for(const z of[3,-5])for(const x of[-13,0,13]){const[a,b]=RS.W(S,x,z);addPad(a,b,10.5,S.gh);plotTake(a,b,11);}}
/* what you stand on there. As a court (towns.js), so horses and bikes take it for a road */
{const c0=courtAt;courtAt=(x,z)=>{if(RS.near(x,z)){const h=RS.h(x,z);if(h!==null)return{kind:'rest',s:{y:h-.07}};}return c0?c0(x,z):null;};}
/* is it on one of them? For whatever stands along a road by itself: snow poles, marker posts */
RS.on=(x,z)=>{const q=RS.near(x,z)&&RS.at(x,z);return!!q&&q.v>-.5&&(q.v<RS.w(q.S,q.u)+1.5&&Math.abs(q.u)<q.S.LB+q.S.LT+2||Math.abs(q.u)<q.S.PW+1&&q.v<q.S.W+q.S.zE+q.S.PD+1);};
/* and what's cut away under the tarmac: the verge that rises beside every road abroad, and the snow the plough pushes up in Norvale */
RS.cut=(x,z,h)=>{if(!RS.near(x,z))return h;const q=RS.at(x,z);if(!q||q.v<-.2)return h;const w=RS.w(q.S,q.u);return w>.25&&q.v<w+1.3?Math.min(h,q.y-.26):h;};
{const n0=nvGround;nvGround=function(x,z,m){return RS.cut(x,z,n0(x,z,m));};for(const L of LANDX)if(L.ground&&RESTS.some(S=>S.land===L.k)){const g0=L.ground;L.ground=(x,z,m)=>RS.cut(x,z,g0(x,z,m));}}
