/* ---------- Isenhalm: the ice in the far north, and the mountain in the middle of it ----------
   The other end of the world from Tamarrakh (js/am/tamarrakh.js), and as quiet about where it is: secret:true. La Cicogna, route 'isn'.
   x 48000 to 62000, z -94000 to -80000. No roads, no places, no jobs, no traffic. docs/ISENHALM.md says what's where. Only sums and lists here: js/island.js (ground, ice, the sights,
   the lights in the sky), js/ispost.js (the strip, the store, the last hut), js/isclimb.js (snowshoes, axes, skis, the cold). Tent, pack, notebook and compass are js/tmcamp.js, for both.
     isP(e,s)      kilometres east and south of the north west corner, to world x, z
     isRaw(x,z)    the ground; ISF says what it's made of on the way
     ISUP, ISRUN   the way up the Halm and the way down on skis: points with a height each. The mountain's cut to fit them
     ISFINDS       what there is to find. Only ever add at the end */
const ISB={x0:48000,x1:62000,z0:-94000,z1:-80000},isP=(e,s)=>[48000+e*1000,-94000+s*1000],isIn=(x,z)=>x>=ISB.x0&&x<ISB.x1&&z>=ISB.z0&&z<ISB.z1;
const ISSTRIP={x:56000,z:-82450,y:11,hw:520,hd:27};
const ISSITES={};for(const[k,e,s,hw,hd,b,y]of[['strip',8,11.55,540,70,130,11],['post',8.02,11.43,84,62,90,11],['hut',7.6,9.0,26,24,60,122],['kettle',2.95,8.15,30,26,60],['gazza',10.95,9.55,34,26,60],['nine',2.25,3.35,30,24,50],['choir',11.75,3.3,34,34,60],['phone',6.9,1.32,14,14,60],['cave',11.12,6.52,13,13,24]]){const[x,z]=isP(e,s);ISSITES[k]={x,z,y,hw,hd,b};}
const isLine=(L)=>{const P=[];let s=0;L.forEach(([e,q,y,w],i)=>{const[x,z]=isP(e,q);if(i)s+=Math.hypot(x-P[i-1].x,z-P[i-1].z);P.push({x,z,y,w,s});});return P;};
const[ISX,ISZ]=isP(7.03,5.12),ISTOP={x:ISX,z:ISZ,y:1480};
/* the way up. Two walls on it: the Stair, above Camp One, and the Face, under Camp Three */
const ISUP=isLine([[7.6,9.0,122,30],[7.45,8.55,192,34],[7.2,8.1,292,34],[7.29,7.66,398,30],[7.31,7.56,418,26],[7.31,7.475,422,26],[7.30,7.44,485,26],[7.27,7.38,494,24],[7.15,7.1,560,26],[6.85,6.75,690,24],[6.75,6.47,800,24],[6.76,6.36,806,24],[6.95,6.1,930,13],[7.05,5.93,1030,14],[7.055,5.905,1036,18],[7.06,5.85,1148,18],[7.068,5.79,1156,16],[7.0,5.6,1262,12],[6.98,5.48,1330,14],[6.99,5.40,1313,12],[7.02,5.28,1398,11],[7.03,5.19,1462,9],[7.03,5.12,1480,9]]);
const ISRUN=isLine([[7.03,5.12,1480,9],[6.88,5.13,1432,26],[6.4,5.35,1258,70],[5.9,5.8,1050,110],[5.55,6.4,842,120],[5.6,7.0,642,120],[5.95,7.6,452,115],[6.5,8.1,302,95],[7.0,8.6,186,70],[7.45,8.95,124,34]]);
const ISCAMP=[['Camp One',7.31,7.525],['Camp Two',6.755,6.415],['Camp Three',7.066,5.80]].map(([n,e,s])=>{const[x,z]=isP(e,s);return{n,x,z};});
const isGrid=(P,r)=>{const M=new Map();P.forEach((b,i)=>{if(!i)return;const a=P[i-1];for(let u=Math.floor((Math.min(a.x,b.x)-r)/200);u<=Math.floor((Math.max(a.x,b.x)+r)/200);u++)for(let v=Math.floor((Math.min(a.z,b.z)-r)/200);v<=Math.floor((Math.max(a.z,b.z)+r)/200);v++){const k=u*4096+v;let l=M.get(k);if(!l)M.set(k,l=[]);l.push(i);}});return M;};
const ISUG=isGrid(ISUP,190),ISRG=isGrid(ISRUN,560),_isn={d:1e9,y:0,w:0,s:0};
function isNear(P,M,x,z){const l=M.get(Math.floor(x/200)*4096+Math.floor(z/200)),o=_isn;o.d=1e9;if(l)for(const i of l){const a=P[i-1],b=P[i],dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz;let t=((x-a.x)*dx+(z-a.z)*dz)/l2;t=t<0?0:t>1?1:t;const d=Math.hypot(a.x+dx*t-x,a.z+dz*t-z);if(d<o.d){o.d=d;o.y=lerp(a.y,b.y,t);o.w=lerp(a.w,b.w,t);o.s=lerp(a.s,b.s,t);}}return o;}
/* how high the Halm is by how far you are from the top of it, before any of its corners are cut */
const ISPROF=[[0,1470],[180,1392],[420,1245],[700,1095],[1000,945],[1350,785],[1850,588],[2400,420],[3100,245],[3900,112],[4800,42],[5800,0]];
const isProf=r=>{if(r>=5800)return 0;let i=1;while(ISPROF[i][0]<r)i++;const a=ISPROF[i-1],b=ISPROF[i];return lerp(a[1],b[1],(r-a[0])/(b[0]-a[0]));};
/* a glacier comes down its east side, with a cave in the end of it; and a frozen fall off the shelf beside that */
const ISGLA=isLine([[7.75,5.55,1000,90],[8.5,5.75,720,170],[9.4,5.95,470,230],[10.2,6.15,290,260],[10.95,6.45,150,230]]),ISGG=isGrid(ISGLA,420);
const[ISVX,ISVZ]=isP(11.12,6.52),ISCAVE={x:ISVX,z:ISVZ},[ISFX,ISFZ]=isP(9.55,7.35),ISFALL={x:ISFX,z:ISFZ};
/* the piste: poles with a rag on, from the strip to the last hut */
const ISPISTE=(()=>{const L=[[8.02,11.37],[8.15,11.1],[8.05,10.75],[7.75,10.45],[7.85,10.05],[8.0,9.7],[7.85,9.35],[7.66,9.07]].map(p=>isP(...p)),P=[];const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);let s=0;for(let i=0;i<L.length-1;i++){const a=L[Math.max(0,i-1)],b=L[i],c=L[i+1],d=L[Math.min(L.length-1,i+2)];for(let k=0;k<20;k++){const t=k/20,x=cr(a[0],b[0],c[0],d[0],t),z=cr(a[1],b[1],c[1],d[1],t),q=P[P.length-1];if(q)s+=Math.hypot(x-q.x,z-q.z);P.push({x,z,s,y:0,w:4});}}return P;})(),ISPG=isGrid(ISPISTE,60);
const isPiste=(x,z)=>Math.min(60,isNear(ISPISTE,ISPG,x,z).d);
/* ice: 0 to 1, bare and blue. up: metres from the middle of the way up. pack: trodden or wind packed. shore: metres in from the water. cr: a crack in the glacier */
const ISF={ice:0,up:1e9,run:1e9,shore:0,pack:0,cr:0,dark:0,r:0};
function isRaw(x,z){const F=ISF,e=(x-ISB.x0)/1000,s=(z-ISB.z0)/1000;F.ice=F.pack=F.cr=F.dark=0;F.up=F.run=1e9;
  /* water to the south, and to the north of it as well, a long way up */
  const c1=(12.72+.42*gnoise(e/2.1+3,7.1)+.12*gnoise(e*1.4,2.2)-s)*1000,c2=(s-.72-.30*gnoise(e/2.4+8,1.7)-.08*gnoise(e*1.7,5.5))*1000,c=Math.min(c1,c2)+16*gnoise(x/80,z/80);F.shore=c;if(c<-60)return-3.5-Math.min(400,-c)*.035;
  const n1=gnoise(x/2900+1.2,z/2700+6.7),n2=gnoise(x/780+5,z/780+9),n3=gnoise(x/190+2,z/190),r=F.r=Math.hypot(x-ISTOP.x,z-ISTOP.z);
  let h=8+26*smooth(200,3200,c)+30*n1*smooth(300,2600,c)+7*n2+1.2*n3;
  /* a lesser range, along the west and the east */{const w=Math.max(smooth(3300,900,x-ISB.x0),smooth(3000,700,ISB.x1-x))*smooth(500,2300,c)*smooth(420,1500,Math.min(Math.hypot(x-ISSITES.nine.x,z-ISSITES.nine.z),Math.hypot(x-ISSITES.kettle.x,z-ISSITES.kettle.z),Math.hypot(x-ISSITES.choir.x,z-ISSITES.choir.z)));if(w>0)h+=w*(60+620*Math.pow(clamp(ridges(x/3300+4.4,z/3300+1.3),0,1.2),1.5)+40*(ridges(x/520,z/520+3)-.45));}
  /* the Halm */
  if(r<6000){const rg=ridges(x/1500+2.1,z/1500+7.4),r2=ridges(x/430+5,z/430),k=smooth(5600,3000,r);/* six long ridges come down from the top, not quite straight, with a hollow between each two */const an=Math.atan2(z-ISTOP.z,x-ISTOP.x)+.42*gnoise(x/1700+4,z/1700+9)+.10*n2+.00016*r,ar=1-Math.abs(((an/6.28318*6+60.18)%1)*2-1),aw=.72+.5*vnoise(Math.floor(an/6.28318*6+60.18)*3.7,1.5),A=(Math.pow(ar,1.5)-.40)*aw*smooth(40,900,r)*smooth(5400,3200,r);
    h=lerp(h,h*.35,smooth(5000,2600,r))+isProf(r)*(1+.10*n1*smooth(300,2500,r))+330*A+k*smooth(60,700,r)*(135*(rg-.50)+52*(r2-.45));
    /* the north side's all edges */const N=smooth(-.1,.8,(ISTOP.z-z)/Math.max(1,r))*smooth(150,600,r)*smooth(3400,1800,r);if(N>0){const q=h/115+1.4*n2+.5*n3,i=Math.floor(q),f=q-i;h=lerp(h,(i+smooth(.55,.98,f)-1.4*n2-.5*n3)*115,N*.75);}}
  /* the glacier: a smooth tongue, sunk a bit between its banks, cracked across where it goes over a step */
  {const g=isNear(ISGLA,ISGG,x,z);if(g.d<g.w*1.75){const t=smooth(g.w*1.7,g.w*.9,g.d+20*n3),y=g.y+16*Math.pow(Math.max(0,1-g.d/g.w),.5)+3*n3;h=lerp(h,y,t);F.ice=.75*smooth(g.w*1.15,g.w*.85,g.d+14*n3);const cr=Math.abs(((g.s+22*gnoise(x/90,z/90)+g.d*.12)/64)%1-.5)*64;if(g.d<g.w*.8&&gnoise(x/150+4,z/150)>-.05){const w=2.6+1.8*gnoise(x/40,z/40);if(cr<w+3){const v=smooth(w+1.2,w-1.0,cr);h-=9*v;F.cr=v;F.ice=Math.max(F.ice,v);}}
      /* the end of it: a blue cliff */const L=ISGLA[ISGLA.length-1].s;if(g.s>L-1){const u=(x-ISGLA[4].x)*.93+(z-ISGLA[4].z)*.37;h=lerp(h,62+4*n2,smooth(38,92,u+14*n3)*t);if(u>20&&u<120)F.ice=Math.max(F.ice,t);}}}
  /* the way down, wide and smooth, and then the way up, over the top of everything */
  {const g=isNear(ISRUN,ISRG,x,z);F.run=g.d;if(g.d<g.w*4.2+40){const k=smooth(g.w*4.1+34,g.w*.9,g.d+10*n3);h=lerp(h,g.y+.045*g.d+1.8*n3+.5*gnoise(x/45,z/45),k);F.pack=k;F.ice*=1-k;}}
  {const g=isNear(ISUP,ISUG,x,z);F.up=g.d;if(g.d<g.w*3.2+16){const k=smooth(g.w*3.1+14,g.w*.95,g.d+7*n3);h=lerp(h,g.y+.05*g.d+(g.w<16?.5:1.1)*n3+.3*gnoise(x/33,z/33),k);F.pack=Math.max(F.pack,k);const w=(g.s>1490&&g.s<1660?0:0)+smooth(.9,1.3,isUpSlope(g.s));F.ice=lerp(F.ice,w,k);}}
  /* a pillow of snow for the summit, just big enough for two */if(r<30)h=lerp(h,1480,smooth(26,7,r));
  /* where the frozen fall comes off its shelf */{const dx=x-ISFALL.x,dz=z-ISFALL.z;if(Math.abs(dx)<330&&Math.abs(dz)<330){const k=smooth(320,150,Math.hypot(dx*.9,dz)),u=dz+.06*Math.abs(dx)+9*gnoise(x/60,z/60)+3*gnoise(x/17,z/17);const y0=232,y1=300;h=lerp(h,lerp(y1+2*n2,y0-.05*Math.max(0,u),smooth(-13,13,u))+.8*n3,k);const f=smooth(34,20,Math.abs(dx)+4*n3)*smooth(-34,-14,u)*smooth(30,14,u);if(f*k>.05)F.ice=Math.max(F.ice,f*k);if(Math.abs(dx)<26&&u>10&&u<60)F.ice=Math.max(F.ice,.8*smooth(60,30,u)*k);}}
  {const d=isPiste(x,z);F.pis=d;if(d<30&&c>600){h-=smooth(26,4,d)*1.0*n3+.14*smooth(5,3.2,d);F.pack=Math.max(F.pack,smooth(8,4,d));}}
  for(const k in ISSITES){const q=ISSITES[k],dx=Math.abs(x-q.x)-q.hw,dz=Math.abs(z-q.z)-q.hd;if(dx>=q.b||dz>=q.b||q.y===undefined)continue;const d=dx>0&&dz>0?Math.hypot(dx,dz):Math.max(dx,dz,0);if(d>=q.b)continue;h=lerp(h,q.y,smooth(q.b,0,d));}
  /* the Kettle: black rock, and hot water in a hole in it */{const q=ISSITES.kettle,R=Math.hypot((x-q.x)/7.4,(z-q.z)/5.4);if(R<9&&q.y!==undefined){F.dark=smooth(7.5,2.6,R+.9*gnoise(x/9,z/9));if(R<1.9)h=q.y+(R<1?-.95+.25*R*R:lerp(-.7,.28,smooth(1,1.22,R)));}}
  /* the beach's black, where the wind keeps it clean, and there's fast ice out from it */if(c<240)h=c<0?lerp(-3.5,.35,smooth(-60,-8,c)):lerp(.35+Math.min(2,c*.02),h,smooth(30,240,c));if(c>8&&c<70)F.dark=Math.max(F.dark,.8*smooth(8,16,c)*smooth(70,34,c)*smooth(-.1,.3,gnoise(x/260,3.3)));
  return h;}
const isUpSlope=s=>{for(let i=1;i<ISUP.length;i++){const a=ISUP[i-1],b=ISUP[i];if(s<=b.s)return(b.y-a.y)/(b.s-a.s);}return 0;};
for(const k in ISSITES){const q=ISSITES[k];if(q.y===undefined){let a=0,n=0;for(const u of[-1,0,1])for(const v of[-1,0,1]){a+=isRaw(q.x+u*q.hw*.7,q.z+v*q.hd*.7);n++;}q.y=Math.round(a/n*10)/10;}}
function isGround(x,z,m){if(m===undefined||m<=2){const t=TILES.get(Math.floor(x/TILE)+','+Math.floor(z/TILE));if(t&&t.res<7){const h=meshH(x,z);if(h!==null)return h;}}return isRaw(x,z)-(m>40?1.5:0);}
const isWater=(x,z)=>{const q=ISSITES.kettle;if(Math.abs(x-q.x)<9&&Math.abs(z-q.z)<8)return Math.hypot((x-q.x)/7.4,(z-q.z)/5.4)<1.05?q.y-.22:null;return(z>ISB.z1-2300||z<ISB.z0+1700)&&isRaw(x,z)<0?0:null;};
const isSea=(x,z)=>{if(z<ISB.z1-2300&&z>ISB.z0+1700)return-9e3;isRaw(x,z);return-ISF.shore;};
/* ---- colours, for isen() in terrain.js ---- ice a good deal bluer than it's red, rock that's bare is dark, and the rest is snow; what's too steep to hold any it works out by itself */
const _isc=new THREE.Color();
function isColour(x,z,h,sl,C){isRaw(x,z);const F=ISF,n=vnoise(x/160,z/160),q=vnoise(x/40+9,z/40);C.setRGB(.70,.735,.79);C.multiplyScalar(.965+.05*n);if(F.pack>0){_isc.setRGB(.745,.765,.80);C.lerp(_isc,F.pack*.7);}
  if(F.ice>0){_isc.setRGB(.34,.60,.74).multiplyScalar(.92+.14*q);C.lerp(_isc,F.ice);}if(F.cr>.3){_isc.setRGB(.10,.30,.46);C.lerp(_isc,F.cr);}
  if(F.dark>0){_isc.setRGB(.15,.145,.15).multiplyScalar(.8+.5*q);C.lerp(_isc,F.dark);}if(F.shore<8){_isc.setRGB(.20,.30,.36);C.lerp(_isc,smooth(8,-20,F.shore));}
  if(F.pis<5){_isc.setRGB(.62,.65,.70);C.lerp(_isc,smooth(5,3,F.pis)*.8);}}

/* ---- things to find ---- as in js/am/tamarrakh.js. keep: what you put in your pocket (js/tmkeep.js) */
const ISFINDS=[
  {k:'hut',n:'The Last Hut',at:[7.6,9.0],r:45,pay:200,hint:'Follow the poles from the airstrip. When there\'s a hut, that\'s it. There isn\'t another.',got:'A stove, a table, four chairs and a door that opens inwards, for a reason. The mountain starts at the back step.'},
  {k:'kettle',n:'The Kettle',at:[2.95,8.15],r:40,pay:900,hint:'West of the hut, a long way over the snow. On a still day you can see it breathing.',got:'Hot water in a black rock, and snow all round it. Somebody\'s left a rubber duck. It\'s been here longer than the hut.'},
  {k:'gazza',n:'La Gazza',at:[10.95,9.55],r:60,pay:1200,hint:'East of the piste, half way to the hut. La Cicogna had a sister. Don\'t ask the captain about it in the air.',got:'La Cicogna\'s big sister. She came down here in one piece and nobody could get her up again. The kettle\'s still on the hook.'},
  {k:'ribs',n:'The Ribs',at:[3.3,12.25],r:70,pay:800,hint:'Go west along the shore from the strip until you\'re walking through something.',got:'A whale, or all of it that lasts. You can walk in at the front and out at the back, and you\'ll duck, though there\'s no need.'},
  {k:'edge',n:'The Edge',at:[5.6,12.42],r:120,pay:600,hint:'The shore\'s busy, west of the runway. You\'ll smell them first.',got:'Where the ice stops and the seals start. They looked up. Then they looked at each other.'},
  {k:'blue',n:'The Blue Room',at:[11.12,6.52],r:42,pay:1500,hint:'A river of ice comes down the east side of the mountain. Go and see where it ends. There\'s a door in it.',got:'Inside the ice. It\'s every blue there is, and one or two they haven\'t named. It creaks, but only when you\'re thinking about it.'},
  {k:'fall',n:'The Curtain',at:[9.55,7.35],r:75,pay:900,hint:'North east of the hut, under the shoulder of the mountain. Water that stopped half way down.',got:'Seventy metres of waterfall, holding very still. Put your ear to it: there\'s a trickle at the back, still going about its business.'},
  {k:'nine',n:'Station Nine',at:[2.25,3.35],r:60,pay:1300,hint:'North from the Kettle, behind the western hills. There were nine of these. This is the one that still sends.',got:'A weather station, still clicking. The last entry in the book is forty years old and says "Snow". The one before it says "Snow".'},
  {k:'choir',n:'The Choir',at:[11.75,3.3],r:60,pay:1300,hint:'North of the ice cave, up on the plain. Wait for a bit of wind.',got:'Pillars of ice in a ring, all different heights. When the wind goes round them they hold a note. It\'s nearly a tune, and it\'s been nearly a tune for a very long time.'},
  {k:'phone',n:'The End of the Line',at:[6.9,1.32],r:30,pay:1500,hint:'As far north as north goes. It\'s red. You\'ll think you\'ve imagined it.',got:'A telephone box, and it works. There\'s nobody to ring but one person, and she picked up before it rang.'},
  {k:'notyet',n:'Not Yet',at:[6.98,5.48],r:28,up:1300,pay:1500,hint:'When you\'re nearly at the top of the Halm, you aren\'t.',got:'It looks like the top. Everybody\'s photographs are of here. There\'s a dip, and then there\'s the rest of it.'},
  {k:'lights',n:'The Lights',at:[7.03,5.12],r:2400,up:700,night:1,pay:2000,hint:'Be a good way up the mountain on a clear night, and look north. Somebody\'s left them on.',got:'Green, mostly, and then all at once pink. They make no noise at all. You keep listening anyway.'},
  {k:'top',n:'The top of the Halm',at:[7.03,5.12],r:12,up:1470,pay:3000,hint:'Up. When there isn\'t any more up, that\'s it.',got:'The top. There\'s a book in a tin, and your name\'s in it now. It\'s one thousand four hundred and eighty metres, and every one of them was uphill.'}];
for(const f of ISFINDS)[f.x,f.z]=isP(...f.at);

/* ---- signal and wireless ---- one station, from the mast at the strip. On top of the mountain it's as clear as a bell */
const isHere=()=>isIn(bodyX(),bodyZ()),isAir=(x,z)=>{const d=Math.hypot(x-ISSITES.post.x,z-ISSITES.post.z),up=smooth(300,1200,bodyY());return clamp(1.02-Math.pow(d/lerp(lerp(5200,9500,FX.night.value),16000,up),.8),0,1)*(1-.8*(FX.isbliz||0));};
/* ---- light ---- low sun, long blue shadows, and nothing in the air to stop you seeing for miles. Until there is. Blizzards go by the clock, like the sand in the south, and they're worse higher up */
const isStorm=(day,h)=>{const r=hash2(day|0,1433);if(r>.46)return 0;const a=8+hash2(day|0,57)*11,l=1.6+1.2*hash2(day|0,91);return smooth(a,a+.4,h)*smooth(a+l,a+l-.4,h);};
{let was0=null;const was=applyTime,a=new THREE.Color();applyTime=function(h,rain){const x=bodyX(),z=bodyZ(),k=FX.isn=landOf(x,z)==='isenhalm'?1:0,n=was(h,k?0:rain);if(!k){FX.isbliz=0;if(was0){skyU.bel.value.copy(was0);was0=null;}return n;}
  const day=1-n,set=smooth(15,18.3,h)*smooth(20.3,19,h)+smooth(5.0,6.3,h)*smooth(9.5,7,h);
  skyU.top.value.lerp(a.set(0x2c68b4),.55*day);skyU.hor.value.lerp(a.setRGB(.80,.87,.93),.60*day);skyU.hor.value.lerp(a.setRGB(.96,.64,.56),Math.min(1,set)*.5);skyU.top.value.lerp(a.setRGB(.30,.30,.58),Math.min(1,set)*.35);
  scene.fog.color.copy(skyU.hor.value);scene.fog.far=lerp(19000,11500,n);scene.fog.near=lerp(1100,400,n);
  const air=typeof plAboard==='function'&&plAboard(),d=FX.isbliz=clamp(isStorm(W.day||0,h)*(air?.25:1)*(.8+.2*smooth(200,900,bodyY())),0,1)*(typeof ISC!=='undefined'&&ISC.den?.2:1);
  if(d>0){a.setRGB(.74,.79,.85).multiplyScalar(.16+.84*day);scene.fog.color.lerp(a,d*.95);skyU.hor.value.lerp(a,d*.95);skyU.top.value.lerp(a,d*.85);scene.fog.far=lerp(scene.fog.far,95,Math.pow(d,.20));scene.fog.near=lerp(scene.fog.near,2,d);sun.intensity*=1-.75*d;}
  sun.color.lerp(a.set(0xfff0dc),.4*day);if(day>0){sun.intensity*=1-.34*day;hemi.intensity*=1-.24*day;}hemi.groundColor.lerp(a.setRGB(.56,.64,.76),.75*day);if(n>.3){hemi.intensity*=1+1.0*n;sun.intensity*=1+1.7*n;}skyU.sunC.value.copy(sun.color);
  /* from up here you can see over the edge of the sea, and it ends in haze */const B=skyU.bel.value,u=air?0:smooth(60,500,bodyY());if(u){if(!was0)was0=B.clone();B.copy(was0).lerp(skyU.hor.value,u);}else if(was0){B.copy(was0);was0=null;}return n;};}

function isStuck(){const t=typeof TMS!=='undefined'&&TMS.isn.tent;if(t)return dmDrop(t.x+Math.sin(t.yaw)*4.5,t.z+Math.cos(t.yaw)*4.5,t.yaw,t.y);const w=ISSITES.hut;return dmDrop(w.x+9,w.z+13,.6,w.y);}
addLand({k:'isenhalm',name:'Isenhalm',...ISB,secret:true,inland:true,flag:[0x24508a,0xf2f6fa,0xc8322a],raw:isRaw,ground:isGround,colour:isColour,sea:isSea,water:isWater,fw:-.3,farS:90,top:1650,fine:true,edge:()=>1e3,bars:(x,z)=>!isHere(),stuck:isStuck,row:()=>null,
  files:[...LANDS.dalmalio.files,'js/ttwild.js','js/tmland.js','js/tmcamp.js','js/island.js','js/ispost.js','js/isclimb.js','js/isbeasts.js']});
soon({far:'isenhalm'},()=>landFar(LANDS.isenhalm));
