/* ---------- what people from each country do with their hair, and the plain choices in the maker ----------
   Loaded before style.js, which puts these on the ends of its lists, and before courier.js draws anything with them.
     NAT_CUTS NAT_BEARDS NAT_CAPS   na: whose they are. No shop has them (nv '-'): they're yours while you're from there (natHas), and
                                    whatever you're wearing when you change citizenship stays yours (natKeep). ADD ONLY TO THE ENDS: saves and
                                    co-op go by the number
     natHair, natBeard, natHat      drawing them, called from courier.js and winter.js
     SPECS specsOn(p,look)          glasses: number 13 in a look
     BULKS bulkOf(look) bulkKit     build: number 14. The finished clothes are made narrower or broader, so any new jacket works by itself
     DYES jktOf(look)               number 15: the colour of the courier jacket you start in, and of nothing else
   A mate on an older copy of the game has never heard of any of it, and sees plain hair, a navy jacket and no glasses. */
const NAT_CUTS=[
  {k:'abob',n:'Sensible bob',na:'aldmoor',p:20,nv:'-',d:'One parting, one hair slide, no nonsense'},
  {k:'awind',n:'Crosswind',na:'aldmoor',p:20,nv:'-',d:'Nobody chooses it. The moor does'},
  {k:'apart',n:'Proper parting',na:'aldmoor',p:20,nv:'-',d:'Straight as the A7, and older'},
  {k:'nridge',n:'Ridge braid',na:'norvale',p:20,nv:'-',d:'Up one side of the hill and down the other'},
  {k:'nhalf',n:'Herder\'s knot',na:'norvale',p:20,nv:'-',d:'Top half busy, bottom half on holiday'},
  {k:'nshag',n:'Winter coat',na:'norvale',p:20,nv:'-',d:'Grown for warmth. Shed in June'},
  {k:'dcurl',n:'Swept curls',na:'dalmalio',p:20,nv:'-',d:'Arranged by a scooter'},
  {k:'dslick',n:'Slicked back',na:'dalmalio',p:20,nv:'-',d:'Every comb line on purpose'},
  {k:'dknot',n:'Low knot and blossom',na:'dalmalio',p:20,nv:'-',d:'Lemon blossom. It fell in, and it stays'},
  {k:'yknot',n:'Cloud knot',na:'yunhai',p:20,nv:'-',d:'High, round, and held by one good pin'},
  {k:'yloops',n:'Looped braids',na:'yunhai',p:20,nv:'-',d:'Round and back again. No hurry'},
  {k:'yplait',n:'One long plait',na:'yunhai',p:20,nv:'-',d:'Started some time ago'},
  {k:'yhalf',n:'Half up, long ribbon',na:'yunhai',p:20,nv:'-',d:'The ribbon arrives shortly after you do'},
  {k:'ttwist',n:'Short twists',na:'tortanya',p:20,nv:'-',d:'Done on a verandah, over one long story'},
  {k:'tpuff',n:'High puff',na:'tortanya',p:20,nv:'-',d:'Closer to the sun than the rest of you'},
  {k:'tbead',n:'Beaded braids',na:'tortanya',p:20,nv:'-',d:'People hear you nodding'}];
const NAT_BEARDS=[{n:'Plaited beard',na:'norvale',p:20,nv:'-',k:'nplait',d:'One plait, one ring, no crumbs'}];
const NAT_CAPS=[{n:'Flat cap',na:'aldmoor',p:20,w:2,nv:'-',k:'aflat',d:'Tweed. For looking at gates and weather'},
  {n:'Long-tailed cap',na:'norvale',p:20,w:4,nv:'-',k:'ntail',d:'They ran out of head and carried on knitting'},
  {n:'Wrapped scarf',na:'dalmalio',p:20,w:1,nv:'-',k:'dwrap',d:'Sea, sun and one knot'}];
/* this file is here before NATION is (visa.js), and style.js asks while it loads */
const natMe=()=>{if(typeof NATION!=='undefined')return NATION;try{return localStorage.getItem('lm-nation')||'aldmoor';}catch(_){return'aldmoor';}};
const natHas=it=>!!it.na&&it.na===natMe();
/* about to be from somewhere else: what's on your head stays yours */
function natKeep(){let n=0;for(const k of["cut","beard","cap"]){const i=LOOK[LOOKS_[k]],it=STOCK[k][i];if(it.na===NATION&&!OWN[k].has(i)){OWN[k].add(i);n++;}}if(n)saveStyle();}

/* ---- strands and braids along any line: at(v), v from 0 to 1 ---- */
const nsV=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nsX=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nsN=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l];};
/* the frame at v: along it, and across it, as far as it can be in line with `side` */
const nsF=(at,v,side)=>{const T=nsN(nsV(at(Math.min(1,v+.02)),at(Math.max(0,v-.02)))),d=T[0]*side[0]+T[1]*side[1]+T[2]*side[2],U=nsN([side[0]-T[0]*d,side[1]-T[1]*d,side[2]-T[2]*d]);return[T,U,nsX(U,T)];};
function nsStrand(p,at,r,m,n,t,side,flat){const S=side||[1,0,0],R=[];for(let j=0;j<=m;j++){const v=j/m,c=at(v),[,U,V]=nsF(at,v,S),q=typeof r==='function'?r(v):r,f=flat||1,l=[];for(let i=0;i<=n;i++){const a=(i%n)/n*6.28319,x=Math.cos(a)*q,y=Math.sin(a)*q*f;l.push([c[0]+U[0]*x+V[0]*y,c[1]+U[1]*x+V[1]*y,c[2]+U[2]*x+V[2]*y]);}R.push(l);}pkSheet(p,R,t);}
function nsBraid(p,at,n,r,H,H2,side){cbBraidAt(p,at);const S=side||[1,0,0],M=new THREE.Matrix4(),q=v=>typeof r==='function'?r(v):r;for(let k=0;k<n;k++){const v=(k+.5)/n,c=at(v),[T,U,V]=nsF(at,v,S),w=q(v),e=k%2?1:-1,cs=Math.cos(.62*e),sn=Math.sin(.62*e),A=[0,1,2].map(i=>U[i]*cs+T[i]*sn),B=[0,1,2].map(i=>T[i]*cs-U[i]*sn),o=e*w*.40;
    M.set(A[0]*w*.72,B[0]*w*1.12,V[0]*w*.78,c[0]+U[0]*o,A[1]*w*.72,B[1]*w*1.12,V[1]*w*.78,c[1]+U[1]*o,A[2]*w*.72,B[2]*w*1.12,V[2]*w*.78,c[2]+U[2]*o,0,0,0,1);const C_=k%2?H:H2;p.tone(C_);p.geo(new THREE.SphereGeometry(1,9,7),C=>C.copy(C_),M);}}
/* the loose end below a tie, and the tie itself */
const nsEnd=(p,c,r,l,H,tie)=>{pkSheet(p,[[-l,.0015],[-l*.72,.62*r],[-l*.3,.95*r],[0,.72*r]].map(([y,w])=>pkRing(9,c[1]+y,w,w,w,c[0],c[2])),H);if(tie)pkSheet(p,[[-.006,.70*r],[-.005,.88*r],[.007,.88*r],[.008,.70*r]].map(([y,w])=>pkRing(10,c[1]+y,w,w,w,c[0],c[2])),tie);};
/* a ribbon, both sides of it */
const nsRib=(p,at,w,m,t,side)=>{for(const flip of[false,true])pkPatch(p,(u,v)=>{const c=at(v),U=nsF(at,v,side||[1,0,0])[1],V=nsX(U,nsF(at,v,side||[1,0,0])[0]),q=typeof w==='function'?w(v):w,e=flip?-.0006:.0006;return[c[0]+U[0]*u*q+V[0]*e,c[1]+U[1]*u*q+V[1]*e,c[2]+U[2]*u*q+V[2]*e];},2,m,t,{flip});};
const nsFlower=(p,c,r,pet,mid,N)=>{const n=nsN(N),U=nsN(nsX([0,1,0],n)),V=nsX(n,U);for(let i=0;i<5;i++){const a=i/5*6.28319,q=[0,1,2].map(k=>c[k]+(U[k]*Math.cos(a)+V[k]*Math.sin(a))*r*.62);pkBall(p,...q,r*.48,r*.48,r*.48,7,5,pet);}pkBall(p,c[0]+n[0]*r*.34,c[1]+n[1]*r*.34,c[2]+n[2]*r*.34,r*.34,r*.34,r*.34,6,4,mid);};

/* a thin lock in front of each ear: out from under the hair, down the cheek, and free below the jaw */
const nsWisp=(p,l,r,H,fem)=>{for(const s of[-1,1])nsStrand(p,v=>{const y=lerp(.036,-l,v),t=lerp(.30,.44,Math.sin(v*2.2)),q=pkHead(s>0?-t:Math.PI+t,Math.max(y,-.050),lerp(.006,.0045,v),fem?.90:1);return[q[0],y,q[2]];},v=>.0006+r*Math.pow(Math.max(0,Math.sin(Math.PI*(.04+.94*v))),.7),10,7,H,[0,0,1],.55);};

/* ---- the hair. o: the helpers hairOn works with (courier.js). true if it was one of these ---- */
function natHair(p,cut,o){const{top,fringe,cur,bump,H,H2,H3,bare,lid,F,L,fem}=o,C=stC,PI=Math.PI,gro=k=>(i,j)=>k*Math.sin(i*3);
  /* thin wisps in front of the ears */
  const wisp=(l,r)=>{if(!lid)nsWisp(p,l,r,H,fem);};
  /* ---- Aldmoor ---- */
  if(cut==='abob'){top(.0050,bare?.0165:.0125,bump(.0004));fringe(1.18,u=>lerp(.068,.012,Math.min(1,Math.abs(u+.42)*.86)),.0085,.0185);
    cur([[-.112,.078,.074,.020],[-.108,.092,.090,.019],[-.094,.101,.102,.017],[-.060,.101,.103,.015],[-.010,.094,.101,.011],[.036,.086,.099,.008],[.070,.074,.094,.004]],.84,(i,j)=>.0012*Math.sin(i*2.9)-(j===0?.004:0),.018);
    if(bare){const c=C(.80,.24,.20);for(const flip of[false,true])pkPatch(p,(u,v)=>pkHead(F-1.02+u*.21,.058-u*.010+(v-.5)*.0085*(1-.35*Math.abs(u)),(flip?.018:.0245)-.003*u*u),6,2,c,{flip});}return true;}
  if(cut==='awind'){const b=(i,j,A,v)=>.0032*Math.sin(i*1.7+j*.8)*(1-v*.4);top(.0060,.0200,b);
    if(bare){/* everything goes to the right of whoever it's on: rows of locks from the windward side over to the lee */
      for(let k=0;k<15;k++){const row=k%3,z=-.062+.034*Math.floor(k/3)+[0,.011,.022][row],x0=[-.052,-.012,.030][row],q=pkHead(Math.atan2(z,x0||.001),.1165-.9*(x0*x0+z*z)*4.2,.012),y0=.118-4.6*(x0*x0+z*z*.62)+.002,len=.066+.018*((k*5)%4)/3;
        const at=v=>[x0+len*v,y0+(row===2?.004-.020*v:.010*Math.sin(v*2.6)-.006*v)+.010*v*v*(k%2),z*(1-.04*v)+.012*v+.003*Math.sin(k*2+v*3)];nsStrand(p,at,v=>.0010+.0215*Math.pow(Math.max(0,Math.sin(PI*(.18+.80*v))),.7),7,8,k%4?H:H3,[0,0,1],.42);}
      for(let k=0;k<6;k++){const z=-.034+.022*k,y0=.066-.012*((k*2)%3),w=pkCol(HEADT,1,y0)*Math.sqrt(Math.max(.1,1-(z/.098)**2)),at=v=>[w+.010+.030*Math.sin(v*1.5),y0-.050*v+.016*v*v*(k%2),z+.026*v];nsStrand(p,at,v=>.0010+.0180*Math.pow(Math.max(0,Math.sin(PI*(.20+.78*v))),.7),6,8,k%2?H:H2,[0,0,1],.5);}
      pkPatch(p,(u,v)=>{const q=pkHead(F+u*.92,lerp(.046+.020*(1-u)*.5+.004*Math.sin(u*13),.100,v),lerp(.0095,.0185,v)+.004*(u+1)*(1-v));return[q[0]+.010*(1-v),q[1],q[2]];},18,6,H);}
    else if(!lid){fringe(.95,u=>.052+.004*Math.sin(u*12),.0075,.0130);for(const s of[-1,1])pkPatch(p,(u,v)=>pkHead(s>0?-.16+u*.40:PI+.16+u*.40,lerp((s>0?-.040:-.016)+.006*Math.sin(u*9)+.022*u*u,.05,v),lerp(.0055,.012,v)+(s>0?.007*(1-v):0)),8,4,H);}
    if(bare)pkPatch(p,(u,v)=>pkHead(PI+.10+u*.44,lerp(-.022+.005*Math.sin(u*9),.05,v),lerp(.0045,.0100,v)),8,4,H);return true;}
  if(cut==='apart'){if(!lid)pkCap(p,L,.0040,.0056,40,10,H.clone().multiplyScalar(.90));if(lid)return true;
    /* the line: x px on the crown. Everything one side of it goes down, everything the other goes up and over */
    const px=-.036,l=[[0,.067],[.5,.066],[1.0,.052],[1.35,.040],[1.9,.052],[2.6,.044],[3.2,.036]],n=56,m=14,R=[];for(let j=-1;j<=m;j++){const r=[];for(let i=0;i<=n;i++){const a=(i%n)/n*6.28319,A=pkAng(a),y0=pkLin(A,l),v=Math.max(0,j)/m,y=lerp(y0,.1165,1-Math.pow(1-v,1.6)),q=pkHead(a,y,0),d=q[0]-px,up=d<0?.0055+.004*smooth(0,.03,-d):.0065+(bare?.0175:.0065)*smooth(0,.014,d)*lerp(1,.45,smooth(.03,.10,d)),h=j<0?-.002:up*smooth(-.05,.25,v)+(bare?.0010*Math.sin(q[2]*420+d*60):0),c=pkHead(a,y,h);if(bare&&d>0)c[1]+=.010*_g2((c[2]+.060)/.034)*smooth(.080,.1165,y);r.push(c);}R.push(r);}
    /* the parting is the step in it, and its shadow. A line of scalp as thin as that only smears across the whole top */const sk=H.clone().multiplyScalar(.55);pkSheet(p,R,(x,y,z)=>y>.055&&Math.abs(x-px-.002)<.0042?sk:H);return true;}
  /* ---- Norvale ---- */
  if(cut==='nridge'){if(!lid){top(.0045,.0085,(i,j)=>.0011*Math.sin(i*3.1));for(const s of[-1,1])for(let k=0;k<6;k++){/* drawn up from the sides to the ridge */const z=-.050+k*.026,at=v=>{const y=lerp([.052,.034,.016,.010,.006,-.004][k],.112,Math.pow(v,.8)),t=lerp(s>0?-.75+k*.42:PI+.75-k*.42,s>0?-PI/2+1.2+k*.16:PI*1.5-1.2-k*.16,v);return pkHead(t,Math.min(y,bare?.112:.084),.0065);};nsStrand(p,at,v=>.0085*(1-.35*v),7,6,k%2?H:H2,[0,0,1],.62);}}
    const over=v=>{const q=lerp(.56,PI*1.02,v),y=Math.sin(q),r=q<PI/2;let a=.02,b=.2;for(let i=0;i<14;i++){const mm=(a+b)/2,Y=mm*y,Z=mm*Math.cos(q)*-1;const d=pkCol(HEADT,Z<0?2:3,Y);Y<.1165&&Math.abs(Z)<d?a=mm:b=mm;}return[0,(a+.013)*y+(r?0:0),-(a+.013)*Math.cos(q)];};
    if(bare)nsBraid(p,over,24,v=>.0205*(.72+.42*Math.sin(PI*Math.min(1,.15+v*.75))),H,H2);
    const z1=.1115,dn=v=>[.004*Math.sin(v*5),lerp(lid?-.122:-.006,-.300,v),lerp(lid?.098:z1,.170,smooth(0,.55,v))-.012*smooth(.6,1,v)];nsBraid(p,dn,lid?14:22,v=>.0205*(1-.36*v),H,H2);nsEnd(p,dn(1),.0140,.046,H,C(.42,.27,.15));wisp(.075,.0055);return true;}
  if(cut==='nhalf'){top(.0050,.0125,gro(.0011));fringe(1.05,u=>.066-.020*Math.abs(u),.0065,.0115,.092);
    cur([[-.225,.060,.040,.066],[-.212,.078,.054,.062],[-.15,.088,.068,.048],[-.085,.088,.083,.028],[-.02,.090,.094,.014],[.035,.085,.099,.008],[.070,.074,.094,.004]],1.22,(i,j)=>.0032*Math.sin(j*2.1+i*.9)*(j<6?1:0));
    if(!lid){const y=bare?.056:.034,z=bare?.112:.110;for(const s of[-1,1])nsBraid(p,v=>{const t=lerp(s>0?-.62:PI+.62,PI/2-s*.10,v);return pkHead(t,lerp(.048,y,v),.0150);},16,.0078,H,H2,[0,1,0]);
      nsStrand(p,v=>[0,y,lerp(z-.012,z+.012,v)],.0125,2,10,C(.40,.25,.13),[1,0,0]);if(bare)pkBall(p,0,y+.004,z+.018,.031,.027,.021,16,10,(x,Y)=>Math.sin(x*420+Y*260)>.2?H:H2);nsStrand(p,v=>[.005*Math.sin(v*5),y-.008-.125*v,z+.012+.010*Math.sin(v*2.6)],v=>.0010+.0190*Math.pow(1-v,.45)*(.75+.25*Math.sin(v*3)),8,9,H2,[1,0,0],.7);}
    else for(const s of[-1,1]){const at=v=>[s*lerp(.052,.080,smooth(0,.5,v)),lerp(-.122,-.235,v),lerp(.030,-.030,v)];nsBraid(p,at,10,.0078,H,H2);}
    return true;}
  if(cut==='nshag'){top(.0070,bare?.0245:.0125,(i,j,A,v)=>.0036*Math.sin(i*1.9+j*1.1)*(1-v*.5));fringe(1.15,u=>.040+.010*Math.sin(u*9)-.022*Math.abs(u),.0105,.0215);
    const w=(i,j)=>.0075*Math.sin(i*2.3+j*1.4)*Math.sin(i*.8+2);cur([[-.205,.082,.060,.052],[-.180,.100,.076,.046],[-.120,.108,.092,.034],[-.055,.106,.102,.020],[.010,.100,.106,.012],[.050,.088,.102,.007],[.070,.078,.096,.004]],1.06,w,.024);
    /* the ends, each going its own way */
    for(let k=0;k<36;k++){const a=1.08+k/35*(PI*2-2.16),X=Math.sin(a),Z=-Math.cos(a),lo=lid,y0=(k%3?-.128:-.080)-(lo?.05:0),r=k%3?.100:.113,f=lo?.88:1;nsStrand(p,v=>[X*(r+.006*Math.sin(v*3+k))*f,y0-(.082+.022*((k*5)%4)/3-(lo?.03:0))*v,.044+Z*(r*.80+.008*v)*f+.012*v*Math.sin(k*2.1)],v=>.0008+.0195*Math.pow(Math.max(0,Math.sin(PI*Math.min(1,.04+.96*Math.pow(v,.8)))),.75),9,8,k%3?H:H2,[-Z,0,X],.60);}return true;}
  /* ---- Dalmalio ---- */
  if(cut==='dcurl'){const curl=(c,r,t0,t)=>{const at=v=>{const a=t0+v*7.4,q=r*(1-.10*v);return[c[0]+Math.cos(a)*q*.80,c[1]+Math.sin(a)*q*.62-(v-.5)*r*1.5,c[2]+Math.sin(a)*q*.60];};nsStrand(p,at,v=>r*.52*Math.pow(Math.sin(PI*(.08+.84*v)),.5),14,6,t,[0,1,0]);};
    top(.0080,bare?.0215:.0125,(i,j,A,v)=>.0034*Math.sin(i*1.6+j*1.5)*(1-v*.3));
    if(bare){let k=0;for(const[y,n,g,a0,a1]of[[.112,5,.022,-2.4,2.6],[.092,9,.024,-2.95,3.0],[.062,11,.022,-2.2,3.4],[.026,9,.020,-.95,3.5],[-.012,8,.019,-.55,3.65]])for(let i=0;i<n;i++){const t=lerp(a0,a1,(i+.5*(k%2))/n),A=pkAng(t);if(A<.95&&y<.055)continue;const right=Math.cos(t)>0?1:0,q=pkHead(t,y,g+right*.006);curl(q,.0175+.004*((k*5)%3)/3+right*.0020,k*1.7,k%3?H:H3);k++;}
      /* and over the forehead, to the right */
      for(let i=0;i<4;i++){const q=pkHead(F-.35+i*.36,.066-.010*i,.018+.003*i);curl(q,.0185,i*2.1,i%2?H:H2);}}
    else if(!lid)fringe(1.0,u=>.056-.010*(u+1),.0085,.0130);
    if(!bare)cur([[-.135,.070,.062,.030],[-.110,.098,.094,.022],[-.060,.104,.106,.016],[0,.096,.102,.011],[.045,.082,.096,.007]],1.05,(i,j)=>.0060*Math.sin(i*2.1+j*1.6),.022);return true;}
  if(cut==='dslick'){if(lid){return true;}/* combed straight back: grooves that run from the brow to the nape */
    const l=[[0,.070],[.5,.074],[1.0,.058],[1.25,.026],[1.42,-.010],[1.7,-.008],[2.1,-.034],[2.6,-.070],[3.2,-.084]],n=96,m=18,R=[],g1=bare?.0165:.0125;for(let j=-1;j<=m;j++){const r=[];for(let i=0;i<=n;i++){const a=(i%n)/n*6.28319,A=pkAng(a),y0=pkLin(A,l),v=Math.max(0,j)/m,y=lerp(y0,.1165,1-Math.pow(1-v,1.7)),b=pkHead(a,y,0),gr=Math.pow(Math.abs(Math.sin((b[0]*130+Math.atan2(b[0],.11-b[1]*.4)*8))),.6),q=pkHead(a,y,j<0?-.003:lerp(.0045,g1,smooth(0,.7,v))+(gr-.6)*.0022*smooth(0,.2,v));if(bare)q[1]+=.009*_g2((q[2]+.058)/.034)*smooth(.082,.1165,y);r.push(q);}R.push(r);}
    pkSheet(p,R,H);for(let k=0;k<7;k++){const s=k-3,q=pkHead(PI/2-s*.17,-.066,.004);nsStrand(p,v=>[q[0],q[1]-.026*v+.010*v*v,q[2]+.004+.022*v*v],v=>.0010+.0085*Math.pow(1-v,.7),5,6,k%2?H:H2,[1,0,0],.6);}
    /* one that got away */
    if(bare)nsStrand(p,v=>pkHead(F+.10+.34*v,.100-.052*v,.0145+.010*Math.sin(v*3)),v=>.0008+.0042*Math.sin(PI*(.12+.8*v)),8,6,H2,[1,0,0],.7);return true;}
  if(cut==='dknot'){top(.0048,.0120,(i,j)=>.0009*Math.sin(i*3));fringe(1.14,u=>lerp(.071,.004,Math.pow(Math.min(1,Math.abs(u)),1.25)),.0080,.0115,.104);wisp(.085,.0060);
    if(lid){for(const s of[-1,1])nsStrand(p,v=>[s*.018+s*.004*Math.sin(v*5),-.122-.060*v,.096+.006*v],v=>.0012+.014*Math.pow(1-v,.7),5,8,H);return true;}
    {const y=-.052,z=.107,c=(x,Y)=>Math.sin(Math.atan2(Y-y,x)*3+Math.hypot(x,Y-y)*330)>-.2?H:H2;pkSheet(p,[[-.034,.004],[-.031,.020],[-.020,.036],[-.004,.0425],[.012,.038],[.024,.024],[.029,.004]].map(([d,r])=>{const l=[];for(let i=0;i<=24;i++){const a=(i%24)/24*6.28319,q=r+(r>.01?.0016*Math.sin(a*6+d*180):0);l.push([Math.cos(a)*q*1.12,y+Math.sin(a)*q*.86,z-d*-1]);}return l;}).reverse(),c);
      for(const s of[-1,1])nsStrand(p,v=>pkHead(PI/2-s*lerp(1.05,.22,v),lerp(-.022,-.046,v),.0105),v=>.0125*(1-.2*v),8,8,s>0?H:H2,[0,1,0],.6);
      const W=C(.96,.95,.90),Y=C(.95,.76,.22);for(const[x,Y0,r]of[[.040,-.022,.0165],[.056,-.044,.0140],[.022,-.012,.0125]]){const N=nsN([.55,.25,.8]),c=[x,Y0,z+.012-(x-.022)*.55],h=pkHit(p,c.map((q,i)=>q+N[i]*.06),N.map(q=>-q),.14);nsFlower(p,h?h.map((q,i)=>q+N[i]*r*.18):c,r,W,Y,N);}for(const[x,Y0,a]of[[.064,-.022,.6],[.050,-.066,-.8]])nsRib(p,v=>[x+.024*v*Math.cos(a),Y0+.024*v*Math.sin(a),z+.002-.010*v],v=>.0068*Math.sin(PI*(.06+.90*v)),5,C(.20,.40,.16),[0,0,1]);}return true;}
  /* ---- Yunhai ---- */
  if(cut==='yknot'){top(.0045,.0115,(i,j)=>.0011*Math.sin(i*3));fringe(1.0,u=>.068,.0060,.0110,.09);if(!lid)for(const s of[-1,1])nsStrand(p,v=>{const q=pkHead(F+s*(.62+.30*v),lerp(.070,-.050,v),.0095+.010*Math.sin(v*PI));return q;},v=>.0010+.0046*Math.pow(1-v,.6),8,6,H,[1,0,0],.6);
    if(bare){const z=.026,y=.150,wood=C(.40,.20,.10),rd=C(.62,.10,.12);nsStrand(p,v=>[0,.112+.030*v,z],v=>.030-.010*Math.sin(v*PI),5,16,H);/* the knot: two turns, one over the other */
      for(const[a,q,r,yy]of[[0,.0205,.0170,y+.004],[1.1,.0165,.0155,y+.024]])nsStrand(p,v=>[Math.cos(a+v*6.6)*q,yy+.0045*Math.sin(v*6.6),z+Math.sin(a+v*6.6)*q],v=>r*(.94+.06*Math.sin(v*40)),22,10,(x,Y,Z)=>Math.sin(Y*520+Math.atan2(Z-z,x)*2)>.35?H2:H,[0,1,0]);pkBall(p,0,y+.036,z,.016,.012,.016,12,7,H);
      nsStrand(p,v=>[0,y-.018+.010*v,z],.0265,1,18,rd);nsStrand(p,v=>[lerp(-.066,.070,v),y+.004+.018*v,z-.004],v=>.0030-.0006*v,3,7,wood);pkBall(p,.072,y+.0225,z-.004,.0062,.0062,.0062,8,6,C(.34,.62,.50));
      for(const s of[-1,1])nsRib(p,v=>[s*(.012+.018*v),y-.018-.105*v+.012*Math.sin(v*3),z+.022+.070*Math.sin(Math.min(1,v*1.25)*1.571)],v=>.0062+.0025*v,9,rd);}
    else if(!lid)pkBall(p,0,-.026,.104,.030,.028,.026,12,8,H);return true;}
  if(cut==='yloops'){top(.0050,.0128,gro(.0009));if(!lid)pkPatch(p,(u,v)=>pkHead(F+u*.60,lerp(.040+.002*u*u,bare?.102:.085,v),lerp(.0115,bare?.0145:.0130,v)+.0006*Math.sin(u*36)),20,6,H);fringe(1.14,u=>lerp(.060,.008,Math.pow(Math.min(1,Math.abs(u)),1.4)),.0072,.0120,.100);wisp(.070,.0058);
    const rd=C(.66,.14,.16);for(const s of[-1,1]){/* down from behind the ear, round, and back up to the ribbon */
      const at=lid?v=>[s*(.072+.020*Math.sin(v*PI)),-.122-.092*Math.sin(v*PI),.050+.030*Math.cos(v*PI)]:v=>{const a=-.30+v*(2*PI-.55);return[s*(.092+.022*Math.sin(v*PI)),-.062+.066*Math.cos(a),.036+.040*Math.sin(a)];};
      nsBraid(p,at,lid?20:32,.0128,H,H2,[1,0,0]);if(!lid){const c=[s*.092,.008,.030];pkBall(p,...c,.0100,.0100,.0100,8,6,rd);for(const e of[-1,1])nsRib(p,v=>[c[0]+s*.007,c[1]+.012*Math.sin(v*PI)*e+.004,c[2]+e*.030*Math.sin(v*PI*.55)],v=>.0030+.0090*Math.sin(PI*Math.min(1,.05+v)),7,rd,[0,1,0]);for(const e of[-.6,.5])nsRib(p,v=>[c[0]+s*(.006+.010*v),c[1]-.070*v,c[2]+e*.024*v],.0050,5,rd,[0,0,1]);}}
    return true;}
  if(cut==='yplait'){top(.0050,.0125,gro(.0010));if(!lid&&!o.shell)pkPatch(p,(u,v)=>pkHead(F+u*.66,lerp(.038+.003*u*u,bare?.102:.085,v),lerp(.0115,bare?.0142:.0130,v)+.0006*Math.sin(u*40)),22,6,H);fringe(1.12,u=>lerp(.062,.010,Math.pow(Math.min(1,Math.abs(u)),1.4)),.0070,.0118,.100);if(!o.shell)wisp(.095,.0062);
    const at=v=>[.006*Math.sin(v*4),lerp(lid?-.122:-.020,-.590,v),lerp(lid?.092:.104,.176,smooth(0,.30,v))-.010*smooth(.5,1,v)],rd=C(.66,.14,.16);if(!lid)pkBall(p,0,-.018,.098,.032,.030,.022,12,8,H);nsBraid(p,at,lid?38:50,v=>.0235*(1-.42*v),H,H2);nsEnd(p,at(1),.0155,.070,H,rd);{const e=at(1);for(const s of[-1,1])nsRib(p,v=>[e[0]+s*(.010+.014*v),e[1]-.050*v,e[2]+.010],.0045,4,rd);}return true;}
  if(cut==='yhalf'){top(.0050,.0125,gro(.0009));fringe(1.14,u=>lerp(.069,.014,Math.pow(Math.min(1,Math.abs(u)),1.3)),.0075,.0120,.104);
    cur([[-.330,.062,.034,.092],[-.318,.074,.042,.090],[-.22,.084,.054,.072],[-.12,.087,.078,.036],[-.02,.089,.093,.014],[.035,.086,.099,.008],[.070,.074,.094,.004]],1.16,(i,j)=>.0013*Math.sin(i*2.9));
    if(!lid){const bl=C(.30,.52,.60),y=bare?.070:.036,z=bare?.114:.116;for(const s of[-1,1])nsStrand(p,v=>pkHead(lerp(s>0?-.50:PI+.50,PI/2-s*.12,v),lerp(.040,y,v),.0125),v=>.0105*(1-.3*v),10,8,s>0?H:H2,[0,1,0],.55);
      if(bare){pkBall(p,0,y+.010,z+.006,.024,.026,.018,14,9,(x,Y)=>Math.sin(Y*420+x*160)>.2?H:H2);}pkBall(p,0,y-.008,z+.014,.010,.009,.008,8,6,bl);
      for(const s of[-1,1]){nsRib(p,v=>[s*(.034*Math.sin(v*PI*.62)+.002),y-.008+.020*Math.sin(v*PI),z+.014-.006*v],v=>.0020+.0105*Math.sin(PI*Math.min(1,.05+v*.95)),8,bl,[0,1,0]);nsRib(p,v=>[s*(.006+.022*v)+.004*Math.sin(v*7+s),y-.010-(s>0?.330:.285)*v,z+.012+.009*Math.sin(Math.min(1,v*2)*1.571)+.002*Math.sin(v*9)],v=>.0068+.0020*v,16,bl);}}return true;}
  /* ---- Tortanya ---- */
  if(cut==='ttwist'){if(!lid)pkCap(p,L,.0040,.0060,40,10,C_SKIN.clone().lerp(H,.80));if(lid)return true;const rows=bare?[[.112,8,.024],[.100,16,.028],[.082,23,.029],[.060,26,.027],[.036,25,.025],[.012,22,.023],[-.012,19,.021],[-.034,13,.018]]:[[.022,16,.017],[-.006,13,.018],[-.032,9,.017]];let k=0;
    for(const[y,n,len]of rows)for(let i=0;i<n;i++){const t=(i+.5*(k%2))/n*6.28319+y*9,A=pkAng(t);k++;if(y<pkLin(A,L)+.004)continue;const a=pkHead(t,y,.004),d=nsN([a[0],Math.max(0,a[1]-.02)*1.1,a[2]*.9]),h=(k*7%5)/5,l=len*(.85+.3*h);nsStrand(p,v=>[a[0]+d[0]*l*v+.002*Math.sin(v*9+k),a[1]+d[1]*l*v-.006*v*v,a[2]+d[2]*l*v+.002*Math.cos(v*9+k)],v=>.0098*(1-.42*v*v)*(1+.13*Math.sin(v*21+k)),7,6,k%2?H:H2,[1,0,0]);}
    {const k2=bare?1:0;if(k2)pkBall(p,0,.142,.004,.012,.010,.012,8,6,H);}return true;}
  if(cut==='tpuff'){top(.0042,.0090,(i,j)=>.0013*Math.sin(i*3.1));fringe(1.0,()=>.068,.0055,.0085,.090);wisp(.045,.0045);const cl=[C(.80,.34,.12),C(.92,.72,.22),C(.12,.42,.34)];
    if(bare){const cy=.150,cz=.052,R=[],n=40,m=18;for(let j=0;j<=m;j++){const e=lerp(-1.05,PI/2,j/m),l=[];for(let i=0;i<=n;i++){const a=(i%n)/n*6.28319,k=j===m?1:1+.10*(vnoise((i%n)*5.3+j*3.1,j*4.7-(i%n)*2.9)-.5)+.030*Math.sin((i%n)*2.7+j*3.3);l.push([Math.cos(a)*Math.cos(e)*.076*k,cy+Math.sin(e)*.068*k,cz+Math.sin(a)*Math.cos(e)*.074*k]);}R.push(l);}pkSheet(p,R,H);
      /* the cloth it's tied with, and its knot in front */
      const c0=[0,.108,.040];for(let k=0;k<3;k++)nsStrand(p,v=>{const a=v*6.28319;return[c0[0]+Math.cos(a)*(.046-.002*k),c0[1]-.004+k*.0095-Math.sin(a)*-.012,c0[2]+Math.sin(a)*(.044-.002*k)];},.0072,22,7,cl[k],[0,1,0]);
      pkBall(p,0,.108,-.010,.014,.012,.010,10,7,cl[0]);for(const s of[-1,1])nsRib(p,v=>[s*.040*v,.110+.030*Math.sin(v*2.2),-.014-.004*v],v=>.0040+.0100*Math.sin(PI*Math.min(1,.05+v*.92)),6,(x,y)=>Math.floor((x*s+y)*170)%3===0?cl[1]:cl[0],[0,1,.2]);}
    else if(!lid)pkBall(p,0,-.020,.104,.044,.040,.034,14,9,H);return true;}
  if(cut==='tbead'){top(.0050,.0100,(i,j,A,v)=>.0024*Math.cos(i/40*6.28319*13)*(1-v*.6));fringe(1.05,u=>.062-.012*Math.abs(u),.0065,.0095,.092);const bd=[C(.80,.26,.12),C(.94,.90,.80),C(.10,.44,.32),C(.92,.70,.20)],n=lid?19:29;
    for(let k=0;k<n;k++){const a=1.13+k/(n-1)*(PI*2-2.26),X=Math.sin(a),Z=-Math.cos(a),out=k%2?.007:0,y0=lid?-.120:(Math.abs(X)>.5?.056:.030),y1=-.205-.020*((k*3)%4)/3,w0=lid?.066:.081,at=v=>{const f=smooth(0,.45,v);return[X*lerp(w0+out*.4,.097+out,f)+.002*Math.sin(v*6+k),lerp(y0,y1,v),lerp(Z*(lid?.070:.099)+.010,.046+Z*(.070+out),f)];};
      nsStrand(p,at,v=>.0088*(1+.13*Math.sin(v*(lid?26:52)+k)),lid?12:22,6,k%2?H:H2,[-Z,0,X]);for(let q=0;q<4;q++){const c=at(1);pkBall(p,c[0],c[1]-.004-q*.0112,c[2],.0082,.0062,.0082,8,5,bd[(q+k)%4]);}}return true;}
  return false;}
function natBeard(p,b,H,jaw,beard,tash){if(BEARDS[b].k!=='nplait')return;const H2=H.clone().multiplyScalar(.84);beard(1.5,.0120,H,null,.018);tash(.034,.0110,H,.0145,.012);
  pkSheet(p,[[-.052,.012],[-.034,.026],[-.012,.040],[.018,.040]].map(([y,r])=>pkRing(16,-.098+y,r,r*.62,r*.55,0,-.052-.002)),H);const at=v=>[.003*Math.sin(v*5),lerp(-.140,-.238,v),lerp(-.060,-.112,smooth(0,.45,v))];nsBraid(p,at,12,v=>.0175*(1-.34*v),H,H2);const e=at(1);nsEnd(p,e,.0125,.030,H,stC(.70,.56,.28));pkSheet(p,[[.006,.0115],[.007,.0145],[.020,.0145],[.021,.0115]].map(([y,w])=>pkRing(12,e[1]+y,w,w,w,e[0],e[2])),stC(.62,.63,.65));}

/* ---- hats. o: winterHat's crown and band ---- */
function natHat(p,K,o){const{crown,band}=o,C=stC;
  if(K==='aflat'){const A=C(.38,.35,.28),B=C(.27,.25,.20),D=C(.52,.44,.28),tw=(x,y,z)=>{const a=Math.atan2(x,-z)*9,c=((Math.floor(a)+Math.floor(y*0+Math.hypot(x,z)*170))%2)?A:B;return _wf.copy(Math.abs(a-Math.round(a/7)*7)<.10?D:c).multiplyScalar(.90+.2*vnoise(x*190,z*190));},up=q=>[q[0],q[1]+.09*q[2],q[2]];
    pkSheet(p,[[.034,.080,.092,.100],[.036,.0905,.106,.1155],[.050,.0985,.118,.1205],[.072,.1040,.127,.1225],[.094,.1035,.128,.1180],[.112,.0960,.119,.1060],[.127,.0780,.097,.0840],[.137,.0480,.060,.0520],[.141,0,0,0]].map(([y,w,f,b],j)=>pkRing(48,y+(j>1?.0:0),w,f,b,0,.002,1).map((q,i)=>up([q[0],q[1]+(j>3&&j<8?.0016*Math.sin(i*.785+j):0),q[2]]))),tw);
    pkBall(p,0,.1425,.002,.0080,.0040,.0080,10,5,B);
    for(const flip of[false,true])pkPatch(p,(u,v)=>{const a=u*.98,ca=Math.cos(a);return[Math.sin(a)*(.100-.004*v),.043-.009*ca+.004-(.008+.008*v)*v-(flip?.0035:0)+.004*u*u,-ca*(.112+.044*v*Math.pow(Math.max(0,Math.cos(a*1.5)),.5))];},18,4,flip?C(.18,.17,.14):tw,{flip:!flip});}
  if(K==='ntail'){const mar=C(.50,.10,.14),gold=C(.88,.70,.28),cr=C(.88,.83,.71),L=[[0,.056],[.9,.040],[1.57,.010],[2.3,-.018],[3.2,-.030]],kn=(c,x,y,z)=>_wf.copy(c).multiplyScalar(.86+.24*vnoise(x*170+y*50,z*170+y*120)),rw=j=>{const q=((j%6)+6)%6;return q===1?gold:q===3?cr:mar;},st=c=>(x,y,z)=>kn(c,x,y,z),SQ=[st(mar),st(gold),st(cr)];
    crown(L,.022,.028,.020,0,0,q=>rw(Math.floor(q)));band(L,.034,.029,(x,y,z)=>kn(cr,x,y,z),64,.0018);
    const at=v=>[.012+.138*Math.sin(Math.min(1,v*1.32)*1.571)-.010*smooth(.6,1,v),.130+.060*Math.sin(Math.min(1,v*1.7)*PI_*.62)-.250*smooth(.14,1,v),.010+.020*v],PI_=Math.PI;nsStrand(p,at,v=>.0560*Math.pow(1-v,1.15)+.0125,42,16,Array.from({length:42},(_,j)=>{const c=rw(j);return SQ[c===gold?1:c===cr?2:0];}),[0,0,1]);
    {const e=at(1),c=(x,y,z)=>_wf.copy(vnoise(x*110+7,z*110+y*90)>.5?cr:gold).multiplyScalar(.85+.3*vnoise(x*210,y*210+z*90)),R=[];for(let j=0;j<=9;j++){const t=-Math.PI/2+j/9*Math.PI,l=[];for(let i=0;i<=16;i++){const k=(i%16)/16*6.28319,q=.027*(j&&j<9?1+.13*Math.sin(i%16*2.9+j*2.3):1);l.push([e[0]+Math.cos(k)*Math.cos(t)*q,e[1]-.018+Math.sin(t)*q,e[2]+Math.sin(k)*Math.cos(t)*q]);}R.push(l);}pkSheet(p,R,c);}}
  if(K==='dwrap'){const S=C(.10,.32,.56),W=C(.93,.91,.84),T=C(.80,.38,.20),l=[[0,.064],[.7,.056],[1.15,.030],[1.45,-.010],[1.9,-.030],[2.5,-.048],[3.2,-.054]];
    crown(l,.0215,.0215,.006,0,(i,j)=>.0011*Math.sin(i*1.3+j*.7),(v,a)=>{const i=Math.floor(a),j=Math.floor(v),q=((i%4)+4)%4,r=((j%4)+4)%4;return q===0&&r===0?W:q===2&&r===2?T:S;});band(l,.013,.0235,W,48);
    {const c=[0,-.046,.124];pkBall(p,...c,.017,.014,.013,12,8,S);for(const s of[-1,1])for(const flip of[false,true])pkPatch(p,(u,v)=>[s*(.006+.034*v)+u*(.007+.019*v),c[1]-.004-.120*v+.006*Math.sin(u*3+s),c[2]+.006+.036*Math.sin(Math.min(1,v*1.4)*1.571)+.004*Math.sin(v*6+u*2)+(flip?-.0012:0)],4,9,[S,S,S,S,S,S,S,T,W],{flip:!flip});}}
}

/* ---- glasses. rx, ry: how big a lens is, e: 1 round, smaller squarer; t: how thick; up: how far the outer corners lift ---- */
const SPECS=[{n:'None'},{n:'Round',c:[.74,.58,.28],rx:.0215,ry:.0205,e:1,t:.0016,y:.003},{n:'Square',c:[.05,.05,.06],rx:.0240,ry:.0175,e:.55,t:.0030,y:.004},{n:'Tortoiseshell',c:[.36,.19,.09],c2:[.62,.38,.16],rx:.0235,ry:.0200,e:.80,t:.0032,y:.004},{n:'Red, winged',c:[.70,.10,.12],rx:.0240,ry:.0160,e:.78,t:.0028,y:.005,up:.008}];
function specsOn(p,look,jaw){const S=SPECS[look[13]||0];if(!S||!S.rx)return;const k=(CAPS[look[8]]||{}).k;if(k==='shades'||k==='cateye')return;const A=stC(...S.c),B=S.c2&&stC(...S.c2),T=B?(x,y,z)=>vnoise(x*260+3,y*260+z*120)>.56?B:A:A,pw=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e),X=.0325;
  /* a lens is flat: it stands off the face at the depth of its nearest point, tipped to follow the head round a little */
  const zc=pkFace(X,S.y,.0105,jaw)[2];for(const s of[-1,1]){const P=(a,d,o)=>{const cx=pw(Math.cos(a),S.e),cy=pw(Math.sin(a),S.e),x=cx*(S.rx+d),y=cy*(S.ry+d)+(S.up?S.up*Math.max(0,cx)*Math.max(0,cy+.5):0);return[s*(X+x),S.y+y,zc-.0015+Math.max(0,x)*.36*Math.max(0,x)*20*.9-o];},R=[[-S.t*.7,0],[-S.t*.7,S.t],[S.t*.7,S.t],[S.t*.7,-S.t*.6],[-S.t*.7,-S.t*.6],[-S.t*.7,0]].map(([d,o])=>{const l=[];for(let i=0;i<=28;i++)l.push(P((i%28)/28*6.28319*s,d,o));return l;});pkSheet(p,R,T);
    const h=P(S.up?.55:.32,S.t,0),g=pkHead(s>0?-.16:Math.PI+.16,S.y+.004,.0050),e=pkHead(s>0?.14:Math.PI-.14,S.y+.002,.0050),d=pkHead(s>0?.30:Math.PI-.30,S.y-.018,.0050),w=Math.max(.0014,S.t*.62);pkTube(p,h,g,w*1.2,w,6,T);pkTube(p,g,e,w,w,6,T);pkTube(p,e,d,w,w*.8,6,T,true);}
  const b=s=>[s*(X-S.rx-S.t*.4),S.y+.005,zc-.0022];const m=[0,S.y+.0085,Math.min(zc-.003,pkFace(0,S.y+.0085,.0040,jaw)[2]-.004)];pkTube(p,b(-1),m,S.t*.62,S.t*.62,6,T);pkTube(p,m,b(1),S.t*.62,S.t*.62,6,T);}

/* ---- build. a: arms and legs, b: the body across, d: the body through, h: hips ---- */
const BULKS=[{n:'Medium',a:1,b:1,d:1,h:1},{n:'Slight',a:.91,b:.945,d:.92,h:.95},{n:'Broad',a:1.09,b:1.075,d:1.11,h:1.055}];
const bulkOf=l=>cbBulk(l);      /* the sliders in between and beyond: cbody.js */
function bulkKit(G,look){const B=bulkOf(look);if(B===BULKS[0])return G;for(const k of['upper','fore','thigh','shin'])G[k].scale(B.a,1,B.a);G.torso.scale(B.b,1,B.d);G.pelvis.scale(B.h,1,(B.d+B.h)/2);return G;}

/* ---- the courier jacket, in something other than navy: b the cloth, the rest worked out from it as the navy one's is ---- */
const DYES=[{n:'Navy',c:[.145,.175,.235]},{n:'Bottle green',c:[.085,.205,.150]},{n:'Sea',c:[.070,.255,.300]},{n:'Plum',c:[.250,.110,.215]},{n:'Berry',c:[.390,.080,.130]},{n:'Rust',c:[.440,.185,.085]},{n:'Sand',c:[.520,.440,.300]},{n:'Slate',c:[.300,.315,.340]}],_dyed=[];
const jktOf=look=>{const i=look[1]===0&&DYES[look[15]]?look[15]:0;if(!i){const J=JACKETS[look[1]];return J&&J.own&&J.skin&&look[0]===1?J.her||(J.her=lcHers(J)):J;}if(!_dyed[i]){const J=JACKETS[0],b=stC(...DYES[i].c),k=b.clone().multiplyScalar(.69),s=b.clone().multiplyScalar(.74);_dyed[i]={...J,b,k,r:k,hem:s,seam:s,elbow:s,yoke:k,pl:s,c:[k,J.c[1]]};}return _dyed[i];};
