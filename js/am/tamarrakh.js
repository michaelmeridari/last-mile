/* ---------- Tamarrakh: the desert in the far south ----------
   Nobody's drawn a map of it. The only way in is La Cicogna (js/plane.js, route 'tam'), and the game keeps quiet about where it is: secret:true in addLand
   keeps it off every map and list. x 48000 to 62000, z 62000 to 76000: far past the horizon from anywhere else. There are no roads in ROADS, no places in
   PLACES, no jobs and no traffic, so nobody's numbers move. docs/TAMARRAKH.md says what's where. Only sums and short lists here; what you can see is in
   js/tmland.js (ground, rock, plants, sights), js/tmpost.js (the airstrip, the store, the last well), js/tmcamp.js (tent, compass, cairns, the notebook).
     tmP(e,s)       kilometres east and south of the corner, to world x, z
     tmRaw(x,z)     the ground; TMF says what it's made of on the way
     TMSITES        level ground: {x,z,y,hw,hd,b}
     TMFINDS        what there is to find, in the order of the notebook. Only ever add at the end */
const TMB={x0:48000,x1:62000,z0:62000,z1:76000},tmP=(e,s)=>[48000+e*1000,62000+s*1000],tmIn=(x,z)=>x>=TMB.x0&&x<TMB.x1&&z>=TMB.z0&&z<TMB.z1;
const TMSTRIP={x:56000,z:64750,y:14,hw:520,hd:27};      /* the runway, west to east */
const TMSITES={};for(const[k,e,s,hw,hd,b,y]of[['strip',8,2.75,540,70,130,14],['post',8.02,2.87,84,62,90,14],['well',6.1,6.05,34,34,70],['ship',1.95,8.3,40,20,60],['ruin',2.75,12.3,62,54,70],['wood',9.35,7.75,60,50,60],['shelf',11.62,6.02,16,14,30],['stones',4.35,9.1,26,26,40]]){const[x,z]=tmP(e,s);TMSITES[k]={x,z,y,hw,hd,b};}
/* mesas and buttes: where, half sizes, which way, how high above the plain. slot: a cleft up into it from the plain to the top, [from, to] in kilometres */
const TMMESA=[{n:'The Table',e:10.5,s:4.95,a:430,b:290,r:.35,H:84,slot:[[10.02,5.42],[10.13,5.31],[10.17,5.2],[10.28,5.13],[10.42,5.02]]},
  {n:'c1',e:2.75,s:4.55,a:150,b:95,r:.3,H:92},{n:'c2',e:3.2,s:4.95,a:78,b:70,r:1,H:74},{n:'c3',e:2.45,s:5.25,a:120,b:62,r:2.1,H:66},{n:'c4',e:3.0,s:5.55,a:62,b:54,r:0,H:82},{n:'c5',e:3.62,s:5.4,a:105,b:58,r:.9,H:58},{n:'c6',e:2.05,s:4.7,a:58,b:50,r:0,H:70},
  {e:12.75,s:5.2,a:210,b:110,r:1.2,H:70},{e:13.05,s:8.9,a:260,b:120,r:1.5,H:96},{e:12.95,s:10.3,a:80,b:70,r:0,H:64},{e:.95,s:7.0,a:190,b:90,r:1.4,H:88},{e:.85,s:10.6,a:230,b:100,r:1.7,H:104},{e:1.35,s:11.4,a:60,b:52,r:0,H:80},{e:5.4,s:3.5,a:52,b:38,r:.5,H:34},{e:11.7,s:3.3,a:70,b:46,r:.2,H:42},{e:9.6,s:12.9,a:170,b:90,r:.4,H:72},{e:6.1,s:13.05,a:120,b:70,r:2.4,H:60},
  {n:'shelf',e:11.68,s:5.92,a:90,b:50,r:.2,H:38}];
for(const m of TMMESA){[m.x,m.z]=tmP(m.e,m.s);m.c=Math.cos(m.r);m.q=Math.sin(m.r);m.R=Math.max(m.a,m.b)*1.25+190;if(m.slot){m.P=[];let s=0;m.slot.map(p=>tmP(...p)).forEach((p,i,L)=>{if(i)s+=Math.hypot(p[0]-L[i-1][0],p[1]-L[i-1][1]);m.P.push({x:p[0],z:p[1],s});});m.L=s;}}
const[TMPX,TMPZ]=tmP(11.45,8.75),TMPAN={x:TMPX,z:TMPZ,rx:1150,rz:760,y:9};
const[TMCX,TMCZ]=tmP(11.35,12.05),TMDENT={x:TMCX,z:TMCZ,R:330};
const[TMSX,TMSZ]=tmP(4.75,11.05),TMOLD={x:TMSX,z:TMSZ,R:700,H:150};
const[TMOX,TMOZ]=tmP(7.55,11.55),TMEYE={x:TMOX,z:TMOZ,y:26,rx:50,rz:31,R:300};       /* the oasis: pool, and the bowl it's in */
/* the piste: from the strip to the last well, and there's nothing after that. A line of old oil drums goes along it (js/tmpost.js) */
const TMPISTE=(()=>{const L=[[8.02,2.92],[7.86,3.2],[7.5,3.45],[7.25,3.85],[7.3,4.3],[7.05,4.72],[6.6,4.95],[6.42,5.35],[6.45,5.7],[6.16,5.96]].map(p=>tmP(...p)),P=[];const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);let s=0;for(let i=0;i<L.length-1;i++){const a=L[Math.max(0,i-1)],b=L[i],c=L[i+1],d=L[Math.min(L.length-1,i+2)];for(let k=0;k<24;k++){const t=k/24,x=cr(a[0],b[0],c[0],d[0],t),z=cr(a[1],b[1],c[1],d[1],t),q=P[P.length-1];if(q)s+=Math.hypot(x-q.x,z-q.z);P.push({x,z,s});}}return P;})();
const TMPG=new Map();TMPISTE.forEach((p,i)=>{if(!i)return;for(let a=Math.floor((p.x-60)/100);a<=Math.floor((p.x+60)/100);a++)for(let b=Math.floor((p.z-60)/100);b<=Math.floor((p.z+60)/100);b++){const k=a*4096+b;let l=TMPG.get(k);if(!l)TMPG.set(k,l=[]);l.push(i);}});
/* metres from the middle of it, 60 if it's nowhere near */
function tmPiste(x,z){const l=TMPG.get(Math.floor(x/100)*4096+Math.floor(z/100));let m=60;if(l)for(const i of l){const a=TMPISTE[i-1],b=TMPISTE[i],dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1;let t=((x-a.x)*dx+(z-a.z)*dz)/l2;t=t<0?0:t>1?1:t;const d=Math.hypot(a.x+dx*t-x,a.z+dz*t-z);if(d<m)m=d;}return m;}

/* ---- the lie of the land ---- sand: how much of it's dune. rk: rock, 0 to 1, cliff: how steep a face. salt: metres in from the edge of the pan. wet: metres from the pool's edge. dark: cinders */
const TMF={sand:0,rk:0,salt:-1e3,wet:1e3,dark:0,ruin:0};
/* one long wave of sand after another: a slow back, a sharp crest, a steep face that looks south east */
function tmDune(x,z,L,A,wn,sd){const w=wn*gnoise(x/(L*3.1)+sd,z/(L*3.1))+.17*gnoise(x/(L*.72),z/(L*.72)+sd),p=(x*.82+z*.57)/L+w,i=Math.floor(p),f=p-i,a0=lerp(.62,1.12,hash2(i,31+sd|0)),a1=lerp(.62,1.12,hash2(i-1,31+sd|0)),br=.38+.62*smooth(-.42,.22,gnoise((x*.57-z*.82)/(L*1.5)+i*3.7,p*.35+sd));
  const s=f<.75?Math.pow(f/.75,1.42):1-smooth(.75,1,f)*.35-.65*(f-.75)/.25;return A*br*lerp(a1,a0,smooth(0,.10,f))*Math.max(0,s);}
const tmErg=(x,z)=>{const e=(x-TMB.x0)/1000,s=(z-TMB.z0)/1000,n=gnoise(e/2.3+4,s/2.3+1);let k=smooth(6.0,7.9,s+1.0*n-(e<4?1.1*smooth(4,2.4,e):0));
  /* round the pan, the wood and the crater it thins out to gravel */const a=Math.hypot((x-TMPAN.x)/(TMPAN.rx+650),(z-TMPAN.z)/(TMPAN.rz+650));k*=smooth(.86,1.25,a+.16*n);k*=smooth(420,900,Math.hypot(x-TMDENT.x,z-TMDENT.z)+120*n);k*=smooth(150,480,Math.hypot(x-TMSITES.wood.x,z-TMSITES.wood.z));
  /* and at the edges there's nothing else */return Math.max(k,smooth(1150,420,Math.min(x-TMB.x0,TMB.x1-x,TMB.z1-z)+430*n+170*gnoise(e*1.9,s*1.9+6))*smooth(2.2,3.6,s));};
function tmMesaH(m,x,z,h){const dx=x-m.x,dz=z-m.z;if(Math.abs(dx)>m.R||Math.abs(dz)>m.R)return h;const u=dx*m.c+dz*m.q,v=-dx*m.q+dz*m.c,a=Math.atan2(v/m.b,u/m.a),r=Math.hypot(u/m.a,v/m.b),M=Math.min(m.a,m.b);
  /* metres out from the rim, which is full of bays and noses */let d=(r-1)*(M+(Math.max(m.a,m.b)-M)*Math.abs(Math.cos(a))*.8)+gnoise(x/95+m.e*3,z/95)*M*.16+gnoise(x/34,z/34+m.s)*8+gnoise(x/13,z/13)*2.2;if(d>150)return h;
  const H=m.H,tal=.34*Math.pow(smooth(150,0,d),1.7),wall=d<0?1:0,cl=smooth(3,-13,d);let y=tal+(.80-.34)*cl+.20*smooth(-20,-32,d);/* a step near the top, where a softer layer's gone */
  let k=y*H;if(d<-20)k+=1.6*gnoise(x/60,z/60)+.5*gnoise(x/17,z/17);TMF.rk=Math.max(TMF.rk,smooth(60,6,d+14*gnoise(x/40,z/40)));let g=h+k;
  if(m.P&&d<160){let b=1e9,bs=0;for(let i=1;i<m.P.length;i++){const p=m.P[i-1],q=m.P[i],ex=q.x-p.x,ez=q.z-p.z,l2=ex*ex+ez*ez;let t=((x-p.x)*ex+(z-p.z)*ez)/l2;t=t<0?0:t>1?1:t;const D=Math.hypot(p.x+ex*t-x,p.z+ez*t-z);if(D<b){b=D;bs=lerp(p.s,q.s,t);}}
    if(b<30){const f=h+m.H*smooth(-.04,1,bs/m.L)*1.0+.3,w=4.2+1.8*gnoise(bs/23,4)+6*smooth(60,0,bs)+7*smooth(m.L-40,m.L,bs),t=b-w;if(t<=0){g=Math.min(g,f+.03*b);TMF.rk=Math.max(TMF.rk,.45);}else g=Math.min(g,f+t*3.4);}}
  return g;}
function tmRaw(x,z){const F=TMF,e=(x-TMB.x0)/1000,s=(z-TMB.z0)/1000;F.sand=F.rk=F.dark=F.ruin=0;F.salt=-1e3;F.wet=1e3;
  /* the sea, on the north side. Metres in from the water */
  const c=(s-1.42-.30*gnoise(e/2.4+2,3.1)-.10*gnoise(e*1.6,9.4))*1000+18*gnoise(x/90,z/90);if(c<-60)return-3.5-Math.min(400,-c)*.035;
  const n1=gnoise(x/3300+5.2,z/2900+1.7),n2=gnoise(x/860+7,z/860+2),n3=gnoise(x/210,z/210+4);
  let h=9+22*smooth(200,5200,c)+15*n1*smooth(200,2600,c)+4.6*n2+1.1*n3+.25*gnoise(x/31,z/31);
  /* low gravel swells and dry gullies on the plain */{const g=1-Math.abs(gnoise(x/620+3,z/780+8)),k=smooth(.93,1,g)*smooth(700,1700,c);h-=k*(3.4+1.6*n2);F.gul=k;}
  const D=tmErg(x,z);let see=1;/* a low way through the sand between the pool and the Old Man, so that it can be seen from up there */if(D>0){const dx=TMOLD.x-TMEYE.x,dz=TMOLD.z-TMEYE.z,l=Math.hypot(dx,dz),t=((x-TMEYE.x)*dx+(z-TMEYE.z)*dz)/l,w=Math.abs((x-TMEYE.x)*dz-(z-TMEYE.z)*dx)/l;if(t>0&&t<l)see=1-.78*smooth(330,90,w)*smooth(60,260,t)*smooth(l-300,l-800,t);}
  if(D>0){F.sand=smooth(0,.16,D);const o=Math.hypot(x-TMEYE.x,z-TMEYE.z),q=Math.hypot(x-TMOLD.x,z-TMOLD.z),calm=smooth(TMEYE.R*.55,TMEYE.R*1.5,o),K=smooth(0,.8,D),edge=smooth(1500,400,Math.min(x-TMB.x0,TMB.x1-x,TMB.z1-z));
    h=lerp(h,24+7*n1+3*n2,K*.8);const old=smooth(TMOLD.R*1.25,TMOLD.R*.35,q);
    h+=K*calm*see*(1-old)*(tmDune(x,z,430,lerp(27,52,smooth(-.3,.5,n1+.4*n2))+26*edge,1.05,3)+8*edge)+K*(.35+.65*calm)*tmDune(x+z*.35,z-x*.35,83,3.7,1.3,11)*(1-.6*old);
    /* the Old Man: arms going off all ways, and one point at the top of them */if(q<TMOLD.R*1.35){const a=Math.atan2(z-TMOLD.z,x-TMOLD.x)+q/900+.25*gnoise(x/320,z/320),t=clamp(1-q/(TMOLD.R*1.3),0,1),rd=Math.pow(1-Math.abs(((a*5/6.28318)%1+1)%1-.5)*2,1);h+=TMOLD.H*Math.pow(t,1.28)*lerp(lerp(.46,1.0,Math.pow(rd,.85)),1,smooth(.80,.97,t));}
    /* and a ring of sand round the pool, high enough that you'd ride past and never know */if(o<900){const r=o+46*gnoise(x/170,z/170)+20*gnoise(x/60,z/60);h=lerp(h,TMEYE.y,smooth(TMEYE.R*1.02,TMEYE.R*.42,r));h+=58*see*smooth(TMEYE.R*.55,TMEYE.R*1.32,r)*smooth(TMEYE.R*2.5,TMEYE.R*1.45,r);}}
  /* rock */for(const m of TMMESA)h=tmMesaH(m,x,z,h);if(F.rk>.3)F.sand*=1-smooth(.3,.7,F.rk);
  /* the pan, as flat as a plate */{const r=Math.hypot((x-TMPAN.x)/TMPAN.rx,(z-TMPAN.z)/TMPAN.rz);if(r<1.75){const m=(1-r)*TMPAN.rz+44*gnoise(x/280,z/280)+12*gnoise(x/80,z/80);F.salt=m;h=m>0?TMPAN.y:lerp(TMPAN.y-.006*m,h,smooth(-8,-430,m));if(m>-40){F.sand*=smooth(-6,-40,m);F.gul=0;}}}
  /* the dent: something came down here once, in a hurry */{const r=Math.hypot(x-TMDENT.x,z-TMDENT.z)+9*gnoise(x/50,z/50);if(r<TMDENT.R*3){const u=r/TMDENT.R,rim=24*Math.exp(-(((u-1)/(u<1?.17:.40))**2));h=lerp(h,30,smooth(2.4,1.1,u));h+=rim-27*(1-smooth(.16,.98,u))+7*Math.exp(-((r/38)**2));F.dark=smooth(2.7,.9,u+.22*gnoise(x/120,z/120)+.12*gnoise(x/37,z/37))*(u<.9?.75:1);F.rk=Math.max(F.rk,.5*smooth(.72,.9,u)*smooth(1.22,1.02,u));F.sand*=1-F.dark;}}
  /* the pool */{const u=(x-TMEYE.x)/TMEYE.rx,v=(z-TMEYE.z)/TMEYE.rz,r=Math.hypot(u,v);if(r<9){const m=(r-1)*TMEYE.rz+3.6*gnoise(x/14,z/14);F.wet=m;if(m<14)h=m<0?TMEYE.y-.35-Math.min(1.9,-m*.16):lerp(TMEYE.y-.30+.10*m,h,smooth(2,14,m));}}
  /* the track: scraped flat, a little below what's either side */{const d=tmPiste(x,z);F.pis=d;if(d<34&&c>900){const k=smooth(30,5,d);let g=h;h-=k*(1.1*n3+.25*gnoise(x/31,z/31)+(D>0?1:0)*0);h-=.16*smooth(5.2,3.4,d);F.sand*=smooth(4,16,d);}}
  for(const k in TMSITES){const q=TMSITES[k],dx=Math.abs(x-q.x)-q.hw,dz=Math.abs(z-q.z)-q.hd;if(dx>=q.b||dz>=q.b)continue;const d=dx>0&&dz>0?Math.hypot(dx,dz):Math.max(dx,dz,0);if(d>=q.b)continue;if(q.y===undefined)continue;h=lerp(h,q.y,smooth(q.b,0,d));if(k!=='ruin'&&k!=='ship')F.sand*=.35+.65*smooth(0,q.b,d);F.gul=0;}
  /* down the beach */if(c<260)h=c<0?lerp(-3.5,.0,smooth(-60,0,c)):lerp(.0+Math.min(2.4,c*.03),h,smooth(20,260,c));F.shore=c;
  return h;}
for(const k in TMSITES){const q=TMSITES[k];if(q.y===undefined){let a=0,n=0;for(const u of[-1,0,1])for(const v of[-1,0,1]){a+=tmRaw(q.x+u*q.hw*.7,q.z+v*q.hd*.7);n++;}q.y=Math.round(a/n*10)/10;}}
/* what you stand on is what's drawn: a crest is sharper in the sums than in squares of six metres */
function tmGround(x,z,m){if(m===undefined||m<=2){const t=TILES.get(Math.floor(x/TILE)+','+Math.floor(z/TILE));if(t&&t.res<7){const h=meshH(x,z);if(h!==null)return h;}}return tmRaw(x,z)-(m>40?1.2:0);}
const tmWater=(x,z)=>{const e=Math.abs(x-TMEYE.x),s=Math.abs(z-TMEYE.z);if(e<90&&s<70){tmRaw(x,z);if(TMF.wet<0)return TMEYE.y-.32;return null;}return z<TMB.z0+2600&&tmRaw(x,z)<0?0:null;};
const tmSea=(x,z)=>{if(z>TMB.z0+2600)return-9e3;tmRaw(x,z);return-TMF.shore;};

/* ---- colours: what the shader (tama in terrain.js) goes by ---- sand .76 and up in the red, rock a lot redder than it's green, salt white, cinders dark, and the rest is gravel */
const _tmc=new THREE.Color();
function tmColour(x,z,h,sl,C){tmRaw(x,z);const F=TMF,n=vnoise(x/140,z/140),q=vnoise(x/37+9,z/37);C.setRGB(.64,.535,.385);_tmc.setRGB(.53,.44,.33);C.lerp(_tmc,smooth(.45,.8,n)*.8);_tmc.setRGB(.68,.595,.45);C.lerp(_tmc,smooth(.4,.1,n)*.6);
  if(F.gul>0&&F.sand<.5){_tmc.setRGB(.64,.55,.42);C.lerp(_tmc,F.gul*.7);}
  if(F.sand>0){_tmc.setRGB(.845,.67,.44).multiplyScalar(.97+.05*n);C.lerp(_tmc,F.sand);}
  if(F.shore<90){_tmc.setRGB(.80,.70,.52);C.lerp(_tmc,smooth(90,30,F.shore));}
  if(F.dark>0){_tmc.setRGB(.20,.17,.155).multiplyScalar(.85+.4*q);C.lerp(_tmc,F.dark*.93);}
  if(F.rk>0){_tmc.setRGB(.66,.36,.20);C.lerp(_tmc,smooth(.05,.6,F.rk));}
  if(F.salt>-90){_tmc.setRGB(.66,.60,.50);C.lerp(_tmc,smooth(-90,-24,F.salt)*.85);_tmc.setRGB(.86,.85,.82);C.lerp(_tmc,smooth(-26,-2,F.salt));}
  if(F.wet<70){_tmc.setRGB(.33,.42,.15).multiplyScalar(.85+.4*q);C.lerp(_tmc,smooth(26,7,F.wet+12*(q-.5)));if(F.wet<1.5){_tmc.setRGB(.34,.33,.20);C.lerp(_tmc,.8);}}
  if(F.pis<9&&F.salt<0&&F.rk<.4){_tmc.setRGB(.665,.565,.43).multiplyScalar(.95+.1*q);C.lerp(_tmc,smooth(6.2,3.6,F.pis)*.9);}
  if(Math.abs(z-TMSTRIP.z)<34&&Math.abs(x-TMSTRIP.x)<TMSTRIP.hw+16){_tmc.setRGB(.66,.575,.45);C.lerp(_tmc,smooth(34,24,Math.abs(z-TMSTRIP.z)));}}
/* tufts of dry grass on the gravel, and the real thing round the water */
function tmGrass(x,y,z,r,C){tmRaw(x,z);const F=TMF;if(F.wet<60&&F.wet>-1){const k=smooth(30,8,F.wet);if(r()>k)return 0;C.setRGB(.30+.08*r(),.40+.08*r(),.13);return(.28+.45*r())*(.4+.6*k);}
  if(F.sand>.35||F.rk>.2||F.salt>-120||F.dark>.2||F.pis<5||F.shore<60||Math.abs(z-TMSTRIP.z)<34&&Math.abs(x-TMSTRIP.x)<560)return 0;const k=smooth(.10,.45,gnoise(x/90+3,z/90))*.20+F.gul*.25;if(r()>k)return 0;C.setRGB(.60+.08*r(),.51,.30);return .16+.26*r();}

/* ---- things to find ---- k, name, where, from how far off it counts, what's written when you do, and the clue that's in the notebook before you have.
   See js/tmcamp.js: the first time pays, and every one leaves you a hint towards another */
const TMFINDS=[
  {k:'well',n:'The Last Well',at:[6.1,6.05],r:45,pay:200,hint:'Follow the drums from the airstrip until there are no more drums.',
    got:'Forty metres down and it tastes of tin. The track stops here. Everything after this is by camel, or by mistake.'},
  {k:'council',n:'The Council',at:[2.85,5.0],r:330,pay:700,hint:'From the last drum, west by south west. Six of them, standing about as if they\'re deciding something.',
    got:'Six red rocks round an empty floor. They were in the middle of a discussion. It\'s gone quiet since you came.'},
  {k:'table',n:'The Table',at:[10.42,5.0],r:230,up:60,pay:900,hint:'The big flat one, east of the drums. It looks as if there\'s no way up. Try the south west corner, where the shadow is.',
    got:'A crack in the rock, just wide enough for a camel with an open mind. From up here you can see all of it, which mostly tells you how much there is.'},
  {k:'eyeN',n:'The Needle\'s Eye',at:[12.45,3.95],r:90,pay:700,hint:'North east of the Table, near the coast. You can see the sky through it before you can see it.',
    got:'A hole in a rock, big enough to ride through. People say a camel can\'t. Yours would like that struck from the record.'},
  {k:'ship',n:'The Perseverance',at:[1.95,8.3],r:110,pay:1200,hint:'The Council\'s smallest member points at it: due south, over the first big sand. A mast, where there oughtn\'t to be one.',
    got:'A ship, upright, seven kilometres from the sea. The log\'s last entry says "nearly there".'},
  {k:'pan',n:'The Blink',at:[11.45,8.75],r:520,pay:700,hint:'South of the Table, where the air wobbles. White, and so flat that you\'ll think you\'ve stopped.',
    got:'Salt, all the way to the edge of everything. Shut one eye and the horizon goes away. That\'s what it\'s called after.'},
  {k:'wood',n:'The Quiet Wood',at:[9.35,7.75],r:80,pay:900,hint:'Between the drums and the salt there\'s a wood without a leaf on it.',
    got:'Trees made of stone. They fell over a very long time ago and nobody heard, so there\'s still some argument about it.'},
  {k:'shelf',n:'The First Post',at:[11.62,6.02],r:32,pay:1100,hint:'Look under the overhang on the little rock south east of the Table. Somebody left a message.',
    got:'Paint on stone, older than anybody. Camels, giraffes, a lake, and somebody running with a parcel under one arm.'},
  {k:'old',n:'The Old Man',at:[4.75,11.05],r:120,up:120,pay:1500,hint:'The tallest dune there is. You can see him from the well on a clear morning, south by south west. Go up along an arm, never up a face.',
    got:'The top of the Old Man. He hums when the sand slides. From here the south side has a green spot in it. Just one, and very small.'},
  {k:'eye',n:'The Green Eye',at:[7.55,11.55],r:125,pay:2500,hint:'There\'s water somewhere in the sand. Everybody\'s cousin has seen it. From the top of the Old Man, look east by south.',
    got:'Water, palms, shade, frogs. It was here the whole time, minding its own business.'},
  {k:'dent',n:'The Dent',at:[11.35,12.05],r:300,pay:1200,hint:'South across the salt and keep going. The ground turns black first.',
    got:'Something landed here in a hurry. The something is still in the middle, about the size of a fridge, and still slightly warm if you\'re the sort who believes that.'},
  {k:'ruin',n:'Old Tamarrakh',at:[2.75,12.3],r:95,pay:1800,hint:'South of the ship, past the last red rock. The town moved out. It left its doors.',
    got:'A town, up to its shoulders in sand. One doorway still has a bell. Nobody\'s in, but it\'s polite to ring.'},
  {k:'stones',n:'The Seven Sleepers',at:[4.35,9.1],r:50,pay:800,hint:'On the way to the Old Man. Six stones lying down, and one that\'s waking up.',
    got:'Seven long stones in a ring. At night the one that stands points at the one star that never moves. So that\'s north, then.'}];
for(const f of TMFINDS)[f.x,f.z]=tmP(...f.at);
/* where the camels stand (js/horses.js, site 'tam') */
const TMPEN={x:TMSITES.well.x+26,z:TMSITES.well.z-8,ox:0,oz:1,rx:1,rz:0,rot:0,R:6,W:(u,v)=>[TMPEN.x+u,TMPEN.z+v],L:(x,z)=>[x-TMPEN.x,z-TMPEN.z],T:null};

/* ---- signal and wireless ---- none, and one station that comes from the airstrip's mast. It carries further at night, and over the high ground */
const tmHere=()=>tmIn(bodyX(),bodyZ()),tmAir=(x,z)=>{const d=Math.hypot(x-TMSITES.post.x,z-TMSITES.post.z),far=lerp(5200,10500,FX.night.value);return clamp(1.02-Math.pow(d/far,.8),0,1)*(1-.7*(FX.tmdust||0));};
/* ---- light: hard and white at noon, a long time going down, and the night so clear that it hums ---- sandstorms go by the clock, so everybody has the same one */
const tmStorm=(day,h)=>{const r=hash2(day|0,977);if(r>.42)return 0;const a=10+hash2(day|0,31)*7;return smooth(a,a+.5,h)*smooth(a+2.1,a+1.6,h);};
{const was=applyTime,a=new THREE.Color();applyTime=function(h,rain){const x=bodyX(),z=bodyZ(),k=FX.tm=landOf(x,z)==='tamarrakh'?1:0,n=was(h,k?0:rain);if(!k){FX.tmdust=0;return n;}
  const day=1-n,set=smooth(15.8,18.3,h)*smooth(20.3,19,h)+.8*smooth(5.0,6.3,h)*smooth(8.6,7,h),noon=smooth(9,11.5,h)*smooth(17,14,h);
  skyU.top.value.lerp(a.set(0x2f74bd),.55*day);skyU.hor.value.lerp(a.setRGB(.88,.82,.70),.62*day);skyU.hor.value.lerp(a.setRGB(.98,.55,.28),Math.min(1,set)*.60);skyU.top.value.lerp(a.setRGB(.30,.22,.44),Math.min(1,set)*.35);
  scene.fog.color.copy(skyU.hor.value);scene.fog.far=lerp(lerp(15500,12500,noon),8200,n);scene.fog.near=lerp(700,260,n);
  const d=FX.tmdust=tmStorm(W.day||0,h)*(typeof plAboard==='function'&&plAboard()?.25:1);if(d>0){a.setRGB(.74,.54,.33).multiplyScalar(.22+.78*day);scene.fog.color.lerp(a,d*.92);skyU.hor.value.lerp(a,d*.92);skyU.top.value.lerp(a,d*.80);scene.fog.far=lerp(scene.fog.far,170,Math.pow(d,.22));scene.fog.near=lerp(scene.fog.near,4,d);sun.intensity*=1-.62*d;}
  sun.color.lerp(a.set(0xffe9c4),.4*day);{const w=day*(1-Math.min(1,set)*.75);sun.intensity*=1-.20*w;hemi.intensity*=1-.20*w;}hemi.groundColor.lerp(a.setRGB(.70,.55,.38),.6*day);if(n>.3){hemi.intensity*=1+1.15*n;sun.intensity*=1+1.6*n;}skyU.sunC.value.copy(sun.color);return n;};}

/* back on your feet: by your tent, if it's up, or at the last well */
function tmStuck(){const t=typeof TMC!=='undefined'&&TMC.tent;if(t)return dmDrop(t.x-Math.sin(t.yaw)*-4.5,t.z-Math.cos(t.yaw)*-4.5,t.yaw,t.y);const w=TMSITES.well;return dmDrop(w.x-9,w.z+10,2.5,w.y);}
addLand({k:'tamarrakh',name:'Tamarrakh',...TMB,secret:true,inland:true,flag:[0xc8642c,0xf2d9a0,0x2a2f5c],raw:tmRaw,ground:tmGround,colour:tmColour,sea:tmSea,water:tmWater,fw:-.3,farS:90,top:420,fine:true,grass:tmGrass,edge:()=>1e3,bars:(x,z)=>!tmHere(),stuck:tmStuck,row:()=>null,
  files:[...LANDS.dalmalio.files,'js/ttwild.js','js/tmland.js','js/tmpost.js','js/tmcamp.js'],stubs:{updateTamarrakh(){}}});
soon({far:'tamarrakh'},()=>landFar(LANDS.tamarrakh));
