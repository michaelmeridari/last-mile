/* ---------- homes: a flat at the top of Skylark House, and places to buy round the kingdom ----------
   Loaded before towns.js, because the plots have to be taken before the rows of buildings go up. Three steps:
     placeHomes()   called from towns.js: finds a plot for each building and levels it
     buildHomes()   at the bottom of main.js's list of scripts: builds them, inside and out
     updateHomes()  every frame: lifts, doors, signs, what's worth drawing
   A building is a few levels, each a plan of walls with holes in them (windows, doorways); the plan gives the
   outside, the inside and what you bump into. Local metres: +z is the front, facing the road, y 0 is the ground floor.
   Going up: HM says which building and level you're on, and homeWalk() does your walking while you're inside. */
const HOMES=[
  {k:'selkie',b:'selkie',lv:0,name:'Driftwood Cottage',where:'Selkie Isle',price:2500,wall:0,about:'Two rooms, a stove, and the sea at the end of the garden'},
  {k:'brannock',b:'brannock',lv:0,name:'14 Foundry Row',where:'Brannock',price:4200,wall:1,about:'End of terrace, upstairs bedroom, parking at the side'},
  {k:'kestrel',b:'kestrel',lv:0,name:'The Net Loft',where:'Kestrel Bay',price:5500,wall:2,about:'Harbour cottage with a blue door, close to the ferry'},
  {k:'farm',b:'farm',lv:0,name:'Hawthorn Farm',where:'Larchwood',price:7800,wall:3,about:'Hidden in the woods at the end of its own lane, with a yard, a barn, sheep, Highland cows and a tractor'},
  {k:'flat10',b:'tower',lv:1,name:'Flat 10A, Skylark House',where:'Aldbury',price:8500,wall:4,about:'One bedroom and a balcony, ten floors up'},
  {k:'flat24',b:'tower',lv:2,name:'The top flat, Skylark House',where:'Aldbury',price:14500,wall:0,about:'The whole of the 24th floor, and all of Aldmoor to look at'},...NVHOMES,...DMHOMES,...THHOMES,...YUHOMES,OBHOME,...DMCHOMES,...ALHOMES,...YVHOMES];   /* only ever add to the end: riders' bits are counted along this list */
const HWALLS=[['Chalk white',0xe9e3d4],['Sage',0xa9b79a],['Duck egg',0xa8c4c2],['Mustard',0xd3a94c],['Terracotta',0xc98463],['Blush',0xdcb3a4],['Slate blue',0x6f8499],['Forest',0x4c6a55]];
const HBLD=[],HDRS=[];   /* the buildings; every door leaf in all of them */
/* what's yours, kept in this browser: {own:Set of k, home:k or '', walls:{k:i}, owe: what's left on a mortgage} */
const HOWN={own:new Set(),home:'',walls:{},owe:0,sig:''};
try{const d=JSON.parse(localStorage.getItem('lm-homes')||'{}');for(const h of HOMES){if(Array.isArray(d.own)&&d.own.includes(h.k))HOWN.own.add(h.k);const w=d.walls&&d.walls[h.k];if(Number.isInteger(w)&&HWALLS[w])HOWN.walls[h.k]=w;}
  if(HOWN.own.has(d.home))HOWN.home=d.home;if(typeof d.owe==='number'&&d.owe>0&&d.owe<1e6)HOWN.owe=d.owe;}catch(_){}
function saveHomes(){try{localStorage.setItem('lm-homes',JSON.stringify({own:[...HOWN.own],home:HOWN.home,walls:HOWN.walls,owe:Math.round(HOWN.owe)}));}catch(_){}HOWN.sig='';}
const homeOf=k=>HOMES.find(h=>h.k===k),myHome=()=>HOWN.home?homeOf(HOWN.home):null,hbOf=h=>HBLD.find(b=>b.k===h.b)||DMHOUSE[h.b];   /* DMHOUSE: Dalmalio's, before they're built (dmlife.js) */

/* ================= 1. finding the plots ================= */
const HSITES={};
/* the best plot beside a road: cands are {r,i,d} with the smallest d best. w,d the plot, gap the front garden, pad how much is levelled */
function homePlot(cands,w,d,gap,pad){cands.sort((a,b)=>a.d-b.d);
  for(const c of cands)for(const side of c.side||[1,-1]){const r=c.r,i=c.i,p=r.pts[i],nx=-p.tz*side,nz=p.tx*side;if(i<6||i>r.n-7||r.pts.slice(i-5,i+6).some(q=>q.br||Math.abs(q.y-p.y)>.45))continue;
    const off=r.half+gap+d/2,cx=p.x+nx*off,cz=p.z+nz*off;
    /* well clear of everything already there, so that levelling this plot can't disturb theirs */
    if(SHELL_REQ.concat(COURTS.map(q=>({x:q.cx,z:q.cz,y:q.s.y}))).some(s=>{const q=Math.hypot(s.x-cx,s.z-cz);return q<w/2+20||q<pad+46&&Math.abs(s.y-p.y)>.35;}))continue;
    if(!footprintClear(cx,cz,-nx,-nz,w+2,d+2,1.5))continue;
    const gh=groundH(cx,cz);if(gh<1.6||Math.abs(rawH(cx,cz)-p.y)>3||[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]].some(([a,b])=>waterAt(cx+nz*a*w*.6+nx*b*d*.6,cz-nx*a*w*.6+nz*b*d*.6)!==null))continue;
    return{x:cx,z:cz,ox:-nx,oz:-nz,y:p.y,p,pv:!!(r.pave&&r.pave[Math.floor((i-1)/60)]),front:{x:p.x+nx*(r.half+1.5),z:p.z+nz*(r.half+1.5)}};}
  return null;}
function placeHomes(){
  const near=(x,z,max,cls,score)=>{const c=[];for(const r of ROADS){if(!cls.includes(r.cls))continue;for(let i=6;i<r.n-6;i+=2){const p=r.pts[i],d=Math.hypot(p.x-x,p.z-z);if(d<max)c.push({r,i,d:score?score(p,d,r):d});}}return c;};
  const take=(k,s,w,d,pad,name)=>{if(!s)return;HSITES[k]=s;addPad(s.x,s.z,pad,s.y);addPad((s.x+s.front.x)/2,(s.z+s.front.z)/2,pad*.75,s.y);YARDS.push({x:s.front.x,z:s.front.z,r:12,home:1},{x:s.x,z:s.z,r:Math.max(w,d)/2+3,home:1});
    SHELL_REQ.push({x:s.x,z:s.z,ox:s.ox,oz:s.oz,y:s.y,type:'home',home:k,name,drv:w/2});};
  const pl=n=>PLACES.find(p=>p.name===n);
  {/* up on Crown Crescent in Aldbury: the river and the castle one way, the country the other */
    const[tx,tz]=ALDWANT.tower,s=homePlot(near(tx,tz,700,['street'],(p,d)=>d),25,19,5,17);
    take('tower',s,25,19,17,'Skylark House');
    /* parking beside it, whichever side has room */
    if(s)for(const e of[1,-1]){const rx=s.oz,rz=-s.ox,v={x:s.x+rx*e*2.6,z:s.z+rz*e*2.6,ox:s.ox,oz:s.oz,y:s.y,sd:e},cx=v.x+rx*e*15.4+s.ox*2,cz=v.z+rz*e*15.4+s.oz*2;
      if(!footprintClear(cx,cz,s.ox,s.oz,12,12,2)||COURTS.some(q=>Math.hypot(q.cx-cx,q.cz-cz)<18)||SHELL_REQ.some(h=>h.home!=='tower'&&Math.hypot(h.x-cx,h.z-cz)<20)||waterLevelAt(cx,cz)!==null||Math.abs(rawH(cx,cz)-s.y)>5)continue;
      addPad(cx,cz,9,s.y);COURTS.push({s:v,kind:'home',sd:e,cx,cz});YARDS.push({x:cx,z:cz,r:8});s.court=v;break;}}
  {const p=pl('Brannock');take('brannock',homePlot(near(p.x,p.z,700,['street'],(q,d)=>Math.abs(d-330)),19,14,3.5,13),18,14,13,'14 Foundry Row');}
  {const q=QUAYS.find(q=>q.name==='Kestrel Bay')||QUAYS[0];take('kestrel',homePlot(near(q.x,q.z0,1500,['street','lane','b','a']),19,14,4,13),18,14,13,'The Net Loft');}
  {/* down its own lane on the empty south shore, its front windows and garden to the sea, the road at its side */
    const c=near(26140,1475,170,['lane'],(p,d)=>d).filter(q=>q.r.name==='Driftwood Lane');let best=null,bd=1e9;
    for(const{r,i}of c)for(const o of[1,-1])for(const side of[1,-1]){const p=r.pts[i],ox=p.tx*o,oz=p.tz*o,nx=-p.tz*side,nz=p.tx*side;if(-(nx*oz-nz*ox)<.9||p.br)continue;const off=r.half+20,x=p.x+nx*off,z=p.z+nz*off,sea=-seaSD(x,z),out=-seaSD(x+ox*20,z+oz*20);
      if(sea<34||sea>75||sea-out<14||groundH(x,z)<1.7||Math.abs(groundH(x,z)-p.y)>1.6||!footprintClear(x,z,ox,oz,20,15,2)||waterAt(x+ox*9,z+oz*9)!==null)continue;
      if(SHELL_REQ.concat(COURTS.map(q=>({x:q.cx,z:q.cz}))).some(q=>Math.hypot(q.x-x,q.z-z)<55)||QUAYS.some(q=>Math.hypot(x-q.x,z-q.z0)<60))continue;
      if(sea<bd){bd=sea;best={x,z,ox,oz,y:p.y,p,pv:false,side:off-r.half,front:{x:p.x+nx*(r.half+1.5),z:p.z+nz*(r.half+1.5)}};}}
    take('selkie',best,18,14,13,'Driftwood Cottage');}
  {/* deep in Larchwood at the end of its own lane, in a clearing with the wood all round it (natureItems in towns.js) */
    const c=[];for(const r of ROADS)if(r.name==='Hawthorn Lane')for(let i=8;i<r.n-8;i++)c.push({r,i,d:r.n-i});
    const s=homePlot(c,19,14,6,13);take('farm',s,18,14,13,'Hawthorn Farm');
    if(s){pastureAt={x:s.x+s.oz*7-s.ox*20,z:s.z-s.ox*7-s.oz*20,r:66};const x=s.x+s.oz*15,z=s.z-s.ox*15;addPad(x-s.ox*3,z-s.oz*3,14,s.y);YARDS.push({x,z,r:14,home:1});SHELL_REQ.push({x,z,ox:s.ox,oz:s.oz,y:s.y,type:'home',home:'farm',name:'Hawthorn Farm yard',drv:8});}}
}

/* ================= 2. building them ================= */
/* where the walker is: building, level, 1 while on its stairs, which lift car (-1 none), out on the balcony, and the floor's height */
const HM={cur:null,lv:0,st:0,car:-1,bal:false,y:0,wx:0,wz:0,spot:null,dn:0,mask:0,t:0};
/* the two lifts: a number that goes up with every trip, from which level to which, seconds since the button was pressed */
const LIFTS=[0,1].map(i=>({i,cx:i?1.6:-1.6,n:0,f:0,t:0,el:999,g:null,dig:''}));
const LIFT={shut:1.3,open:1.2,z0:-8.3,zd:-6.2,hw:.6},TOWER_FLOORS=24,floorY=k=>k?4.4+(k-1)*3.4:0;
/* light for the rooms, the same recipe as the shops' (js/buildings.js) but told where the windows are. Style 11 is painted wall, in the owner's colour; 12 is marble */
const HROOM_VS=PHOTO_RVS[0]+'attribute vec4 fA;varying vec3 vP,vN,vC;varying float vS;void main(){vP=position;vN=normal;vC=color;vS=fA.z;'+PHOTO_RVS[1]+'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const HROOM_FS=()=>`${PHOTO_GL}uniform float uNight,uRain,uCh;uniform vec3 uAmb,uLC,uWall;uniform vec4 uL[10],uW[8];${SW_GL}varying vec3 vP,vN,vC;varying float vS;${GLSL_NOISE}
  void main(){vec3 c=vC,p=vP,n=normalize(vN);if(!gl_FrontFacing)n=-n;float s=floor(vS+.5),glow=0.,sp=0.;vec2 fl=p.xz,wl=abs(n.y)>.7?p.xz:abs(n.x)>abs(n.z)?vec2(p.z,p.y):vec2(p.x,p.y);
   if(s==1.){float r=floor(p.x/.17),z=p.z+h21(vec2(r,3.))*4.,k=floor(z/1.7);c*=.78+.34*h21(vec2(r,k))+.16*vn(vec2(p.x*38.,p.z*2.2));float a=fwidth(p.x)/.17;vec2 e=abs(fract(vec2(p.x/.17,z/1.7))-.5);c*=1.-.55*max(smoothstep(.47-a,.5,e.x)*smoothstep(.8,.2,a),smoothstep(.497,.5,e.y));sp=.18;}
   else if(s==2.){vec2 q=fl/.62,i=floor(q);c*=.86+.16*h21(i)+.12*vn(fl*6.);vec2 a=fwidth(q),e=abs(fract(q)-.5);c*=1.-.35*max(smoothstep(.47-a.x,.5,e.x),smoothstep(.47-a.y,.5,e.y));sp=.14;}
   /* fabric: laid flat on carpets and seats, hung down the sides of chairs and beds */
   else if(s==3.){float k=smoothstep(.45,.75,abs(n.y));c*=.80+.20*mix(vn(wl*34.),vn(fl*34.),k)+.10*mix(vn(wl*7.),vn(fl*7.),k);}
   else if(s==4.){float a=fwidth(wl.x)/.14;c*=1.-.35*smoothstep(.45-a,.5,abs(fract(wl.x/.14)-.5))*smoothstep(.8,.2,a);c*=.93+.1*vn(vec2(wl.x*30.,wl.y*3.));}
   else if(s==5.)c*=.96+.06*vn(wl*1.4)+.03*vn(wl*14.);
   else if(s==6.)glow=1.;
   else if(s==7.){c*=.82+.30*vn(vec2(p.x*3.+p.y*31.,p.z*3.+p.y*7.))+.08*vn(p.xz*40.);sp=.16;}
   else if(s==8.){vec2 q=wl/vec2(.2,.1);q.x+=.5*mod(floor(q.y),2.);vec2 a=fwidth(q),e=abs(fract(q)-.5);c*=(.94+.1*h21(floor(q)))*(1.-.22*max(smoothstep(.45-a.x,.5,e.x),smoothstep(.41-a.y,.5,e.y))*smoothstep(.9,.2,max(a.x,a.y)));sp=.25;}
   else if(s==9.){c*=.9+.12*vn(p.xy*3.+p.z);sp=.3;}
   else if(s==10.){vec2 q=wl/vec2(.52,.27);float r=floor(q.y);q.x+=h21(vec2(r,2.))*3.;vec2 e=abs(fract(q)-.5);float h=h21(floor(q));c*=.72+.42*h+.16*vn(wl*9.);c=mix(c,vec3(.62,.58,.50),max(smoothstep(.42,.49,e.x),smoothstep(.38,.48,e.y))*.55);}
   else if(s==11.){c=uWall*(.97+.05*vn(wl*1.4)+.03*vn(wl*14.));}
   else if(s==13.){float y=p.y/.235,k=floor(y),f=fract(y);c*=(.50+.62*sin(f*3.1416))*(.86+.20*h21(vec2(k,abs(n.x)>.5?5.:9.)))*(.90+.18*vn(vec2(wl.x*2.2+k*7.,p.y*30.)));}   /* round logs, one on another */
   else if(s==12.){vec2 q=(n.y>.5?fl:wl)/1.1,i=floor(q),e=abs(fract(q)-.5),a=fwidth(q);float v=vn(q*2.3+vn(q*5.)*1.7);c*=.90+.10*h21(i)-.09*smoothstep(.035,.0,abs(v-.5));c*=1.-.25*max(smoothstep(.485-a.x,.5,e.x),smoothstep(.485-a.y,.5,e.y));sp=.45;}
   ${PHOTO_ROOM}${SW_IN}if(glow>.5){gl_FragColor=vec4(c*(1.-sD*.74),1.);return;}
   float day=(1.-uNight)*(1.-uRain*.35);vec3 L=uAmb*(.74+.26*n.y)*(.92+.32*day);L*=1.-sD*mix(.12,.62,uNight);
   for(int i=0;i<10;i++){if(uL[i].w<=0.)break;vec3 d=uL[i].xyz-p;float r2=dot(d,d);float nl=clamp(dot(n,d/sqrt(r2))*.8+.2,0.,1.);float k=uL[i].w*mix(.58,1.2,uNight);if(sD>.5&&!inB(sB,uL[i].xyz))k*=.10;L+=uLC*k*nl/(1.+r2*.26);if(sp>0.&&n.y>.9){vec2 q=uL[i].xz-p.xz;L+=uLC*k*sp*exp(-dot(q,q)*1.1);}}
   /* daylight from each window, and a warm patch on the floor in front of it */
   for(int k=0;k<8;k++){if(uW[k].w<=0.)break;vec3 d=uW[k].xyz-p;float r2=dot(d,d);L+=vec3(.88,.94,1.)*day*uW[k].w*clamp(dot(n,normalize(d))*.9+.1,0.,1.)/(1.+r2*.17);if(n.y>.9){vec2 q=d.xz;L+=vec3(1.,.93,.78)*day*.30*uW[k].w*exp(-dot(q,q)*.30);}}
   float ao=.80+.20*smoothstep(0.,.8,p.y+.2);ao*=mix(.82,1.,smoothstep(0.,.6,uCh-p.y+(n.y<-.7?9.:0.)));if(p.y<.35&&n.y<.5)ao*=.70+.30*smoothstep(0.,.35,p.y);
   vec3 o=c*L*ao;o=mix(o,1.-exp(-o*1.25),smoothstep(.45,1.1,max(o.r,max(o.g,o.b))));gl_FragColor=vec4(o,1.);}`;
function homeMat(o){const v4=(l,n)=>Array.from({length:n},(_,i)=>new THREE.Vector4(...(l[i]||[0,0,0,0])));
  return new THREE.ShaderMaterial({vertexColors:true,side:THREE.DoubleSide,vertexShader:HROOM_VS,fragmentShader:phLean(HROOM_FS()),uniforms:{...PHOTO.u,...swU(),uNight:FX.night,uRain:FX.rain,uCh:{value:o.ch},uAmb:{value:new THREE.Color(o.amb||0x6a6054)},uLC:{value:new THREE.Color(o.lamp||0xffdcae)},uWall:o.wall||{value:new THREE.Color(0xe9e3d4)},uL:{value:v4(o.lamps,10)},uW:{value:v4(o.win||[],8)}}});}

/* the tiles behind a worktop, cut round any window in that wall (b.lw: the walls of the level it's on): [from, to, bottom, top] in the kitchen's own metres */
function hTiles(b,x0,x1){const[X,Z,c,s]=b.pl||[0,0,1,0],H=[];for(const w of b.lw||[]){const al=w.ax==='x'?Math.abs(c):Math.abs(s),off=(w.ax==='x'?Z:X)-w.at;if(al<.9||Math.abs(off)>.4)continue;const o=w.ax==='x'?X:Z,d=w.ax==='x'?c:-s;
    for(const h of w.h||[])if(h.k==='win'||h.k==='glass'){const a=(h.a-.085-o)/d,e=(h.b+.085-o)/d;H.push({a:Math.min(a,e),b:Math.max(a,e),y0:h.y0-.05,y1:h.y1+.055});}}
  return hCut(x0,x1,.92,1.42,H);}
/* ---- furniture. Every piece stands with its back at the spot given and faces +z before it's turned by rot ---- */
const HF={
  at(b,x,z,rot){b.at(x,0,z,rot||0);b.pl=[x,z,Math.cos(rot||0),Math.sin(rot||0)];},
  /* what you bump into, in the piece's own space */
  sol(b,x0,x1,z0,z1){const[x,z,c,s]=b.pl,P2=(a,d)=>[a*c+d*s+x,-a*s+d*c+z],A=P2(x0,z0),B=P2(x1,z1);b.solids.push([Math.min(A[0],B[0]),Math.max(A[0],B[0]),Math.min(A[1],B[1]),Math.max(A[1],B[1])]);},
  end(b){b.m=null;},
  /* the front of a drawer or a cupboard: a frame round a sunk panel, standing 2 cm off whatever it's on. k: 'l'/'r' a knob on that side, 'd' in the middle, 'b' a bar to pull across the top, 'u' along the bottom */
  front(b,x0,x1,y0,y1,z,c,k,m,mat){const C=new THREE.Color(c),D=C.clone().multiplyScalar(.86),f=Math.min(.055,(y1-y0)*.24),s=b.fd[2],Z=z+.02,B=z+.007;b.quad([x0,y0,Z],[x1,y0,Z],[x1-f,y0+f,Z],[x0+f,y0+f,Z],C);b.quad([x1,y0,Z],[x1,y1,Z],[x1-f,y1-f,Z],[x1-f,y0+f,Z],C);b.quad([x1,y1,Z],[x0,y1,Z],[x0+f,y1-f,Z],[x1-f,y1-f,Z],C);b.quad([x0,y1,Z],[x0,y0,Z],[x0+f,y0+f,Z],[x0+f,y1-f,Z],C);
    b.quad([x0+f,y0+f,B],[x1-f,y0+f,B],[x1-f,y1-f,B],[x0+f,y1-f,B],D);b.quad([x0+f,y0+f,Z],[x1-f,y0+f,Z],[x1-f,y0+f,B],[x0+f,y0+f,B],C);b.quad([x0+f,y1-f,B],[x1-f,y1-f,B],[x1-f,y1-f,Z],[x0+f,y1-f,Z],D);b.quad([x0+f,y0+f,Z],[x0+f,y0+f,B],[x0+f,y1-f,B],[x0+f,y1-f,Z],D);b.quad([x1-f,y0+f,B],[x1-f,y0+f,Z],[x1-f,y1-f,Z],[x1-f,y1-f,B],D);
    b.quad([x0,y0,z],[x0,y0,Z],[x0,y1,Z],[x0,y1,z],D);b.quad([x1,y0,Z],[x1,y0,z],[x1,y1,z],[x1,y1,Z],D);b.quad([x0,y1,Z],[x1,y1,Z],[x1,y1,z],[x0,y1,z],C);b.quad([x0,y0,z],[x1,y0,z],[x1,y0,Z],[x0,y0,Z],D);
    if(k){const M=m||0xc9b26a,cx=(x0+x1)/2;b.st(9);if(k==='b'||k==='u'){const y=k==='b'?y1-f*.55:y0+f*.55,h=Math.min(.09,(x1-x0)*.28);b.tube([cx-h,y,Z+.022],[cx+h,y,Z+.022],.007,.007,6,M);for(const e of[-h*.8,h*.8])b.tube([cx+e,y,Z],[cx+e,y,Z+.022],.005,.005,4,M);}else{const X=k==='d'?cx:k==='l'?x0+f*.5:x1-f*.5,Y=k==='d'?(y0+y1)/2:mat||(y0+y1)/2;b.tube([X,Y,k==='d'?B:Z],[X,Y,Z+.016],.006,.006,5,M);b.ball(X,Y,Z+.024,.015,M);}b.st(s);}},
  /* a colour for a towel or a cushion that isn't the same in every house */
  tint(b,l){const[x,z]=b.pl||[0,0];return l[Math.floor(Math.abs(Math.sin(x*12.99+z*78.23+(b.ch||0)*3.1)*4375))%l.length];},
  bed(b,x,z,rot,c,o){o=o||{};HF.at(b,x,z,rot);const w=o.w||.86;(b.heads=b.heads||[]).push([x,z,rot,w]);const wd=o.wood||0x6a4529,W2=new THREE.Color(wd).multiplyScalar(1.18),W0=new THREE.Color(wd).multiplyScalar(.82),C=new THREE.Color(c),D=C.clone().multiplyScalar(.75),E=C.clone().lerp(_gc.set(0xf2ead8),.55);
    b.st(7);for(const q of[-w+.05,w-.05]){b.tube([q,0,2.05],[q,.20,2.05],.026,.040,8,W0);b.box(q-.03+(q<0?-.02:.02),.17,.05,q+.03+(q<0?-.02:.02),.34,2.10,wd,true);}b.box(-w+.02,.17,2.06,w-.02,.34,2.10,wd,true);b.box(-w+.05,.26,.07,w-.05,.335,2.05,W0,true);
    /* the head: two posts with caps, a shaped rail and panels between */
    for(const s of[-1,1]){b.box(s*(w+.05)-.04,0,0,s*(w+.05)+.04,1.12,.075,wd);b.soft(s*(w+.05)-.05,1.12,-.0,s*(w+.05)+.05,1.17,.085,W2,.015,.012);}{const n=Math.max(2,Math.round(w/.29));b.box(-w,.30,.02,w,1.06,.035,W0,true);for(const[y0,y1]of[[.30,.62],[.98,1.08]])b.box(-w,y0,.012,w,y1,.062,wd,true);for(let i=0;i<=n;i++){const u=lerp(-w,w,i/n);b.box(Math.max(-w,u-.035),.62,.02,Math.min(w,u+.035),.98,.055,W2);}for(let i=0;i<8;i++){const u=lerp(-w,w,i/8),v=lerp(-w,w,(i+1)/8),y=q=>1.095+.045*(1-(q/w)**2);for(const[p,q,s]of[[u,v,1],[v,u,-1]])b.quad([p,1.08,s>0?.062:.012],[q,1.08,s>0?.062:.012],[q,y(q),s>0?.062:.012],[p,y(p),s>0?.062:.012],W2);b.quad([u,y(u),.062],[v,y(v),.062],[v,y(v),.012],[u,y(u),.012],W2);}}
    /* mattress, sheet turned back over the quilt, a blanket folded across the foot */
    b.st(3);b.soft(-w+.02,.335,.085,w-.02,.55,2.06,0xf2ede2,.05,.004);b.soft(-w-.012,.36,.80,w+.012,.606,2.09,C,.05,.010);b.soft(-w-.016,.39,.62,w+.016,.622,.88,0xf7f3ea,.035,.006);b.soft(-w-.018,.375,1.50,w+.018,.622,1.93,E,.03,.004);b.soft(-w-.021,.37,1.545,w+.021,.629,1.885,D,.03,.004);
    b.st(0);for(const q of w>.7?[-w*.48,w*.48]:[0]){b.pillow(q,.665,.37,w>.7?w*.86:Math.min(.68,w*1.5),.44,.20,-1.28,q?(q<0?.05:-.04):.03,0xfbf8f0);if(w>.7)b.pillow(q*.94,.73,.215,w*.74,.36,.16,-.62,q<0?-.05:.06,E);}
    b.shade(0,1.1,w*2+.8,2.9,.6);HF.sol(b,-w,w,0,2.12);HF.end(b);
    for(const e of o.sides||[-1,1]){HF.at(b,x,z,rot);const q=e*(w+.36);HF.bedside(b,q,wd,W2,W0);if(e===(o.sides||[-1,1])[0])hrSet(b,q,.55,.355,rot);HF.sol(b,q-.22,q+.22,0,.44);HF.end(b);}},
  /* the little cupboard by a bed with a lamp on it, in whatever space b is in */
  bedside(b,q,wd,W2,W0){b.st(7);for(const u of[-.18,.18])for(const k of[.07,.38])b.tube([q+u,0,k],[q+u,.15,k],.014,.022,7,W0);b.box(q-.21,.14,.04,q+.21,.515,.41,wd,true);b.soft(q-.24,.515,.025,q+.24,.55,.445,W2,.010,0,.02);HF.front(b,q-.19,q+.19,.355,.495,.41,W2,'d');HF.front(b,q-.19,q+.19,.165,.34,.41,W2,'d');
    b.st(9);b.tube([q,.55,.2],[q,.565,.2],.075,.07,14,0xb08a4a,true);b.st(0);for(const[y0,y1,r0,r1]of[[.565,.61,.028,.062],[.61,.66,.062,.058],[.66,.72,.058,.016]])b.tube([q,y0,.2],[q,y1,.2],r0,r1,12,0xe6dccb);b.st(9);b.tube([q,.72,.2],[q,.78,.2],.009,.009,6,0xb08a4a);b.st(6);b.tube([q,.76,.2],[q,.95,.2],.125,.085,16,0xffe3b4);b.shade(q,.2,.9,.9,.4);},
  wardrobe(b,x,z,rot,c,w){HF.at(b,x,z,rot);w=w||.62;const C=new THREE.Color(c||0x6a4529),D=new THREE.Color(c?C:_gc.set(0x7c5232)).multiplyScalar(c?1.12:1),E=C.clone().multiplyScalar(.78);b.st(7);b.box(-w+.03,0,.05,w-.03,.08,.53,E);b.box(-w,.07,.02,w,2.05,.565,C);b.box(-w-.02,2.05,.0,w+.02,2.085,.60,D,true);b.box(-w-.045,2.085,0,w+.045,2.14,.625,E,true);
    /* a long drawer or two along the bottom, tall doors over them */
    const n=Math.max(2,Math.round(w*2/.6)),u=k=>lerp(-w+.03,w-.03,k/n),m=Math.max(1,Math.round(n/2)),v=k=>lerp(-w+.03,w-.03,k/m);for(let k=0;k<m;k++)HF.front(b,v(k)+.006,v(k+1)-.006,.11,.36,.565,D,'b');for(let k=0;k<n;k++){const a=u(k)+.006,e=u(k+1)-.006,r=k%2||n%2&&k===n-1;HF.front(b,a,e,.385,1.05,.565,D);HF.front(b,a,e,1.05,2.03,.565,D);b.st(9);const X=r?a+.03:e-.03;b.tube([X,.98,.612],[X,1.16,.612],.008,.008,6,0xc9b26a);for(const y of[1.0,1.14])b.tube([X,y,.583],[X,y,.612],.006,.006,4,0xc9b26a);b.st(7);}
    b.shade(0,.3,w*2+.5,1.2,.55);HF.sol(b,-w,w,0,.6);HF.end(b);},
  sofa(b,x,z,rot,c,w){HF.at(b,x,z,rot);w=w||.95;const C=new THREE.Color(c),D=C.clone().multiplyScalar(.84),L=C.clone().multiplyScalar(1.06),n=w>.7?2:1,iw=w-.17;b.st(3);b.soft(-w+.02,.13,.03,w-.02,.41,.85,D,.04,0);
    /* the back leans a little; the arms are rolled */
    b.shell([[.13,-w+.02,w-.02,0,.20,.03],[.60,-w+.02,w-.02,0,.21,.05],[.80,-w+.03,w-.03,.0,.20,.06],[.855,-w+.06,w-.06,.02,.175,.05],[.87,-w+.10,w-.10,.05,.14,.04]],C,0);
    for(const s of[-1,1]){const a=s<0?-w:w-.17,e=a+.17;b.shell([[.13,a+.01,e-.01,.02,.85,.03],[.50,a+.01,e-.01,.02,.85,.03],[.545,a-.012,e+.012,.02,.865,.04],[.59,a-.008,e+.008,.02,.862,.05],[.62,a+.03,e-.03,.04,.84,.05]],C,.004);b.st(7);b.tube([(a+e)/2,.572,.862],[(a+e)/2,.572,.872],.028,.024,10,0x4a2f1f,true);b.st(3);}
    for(let k=0;k<n;k++){const a=-iw+k*2*iw/n+.004,e=a+2*iw/n-.008;b.soft(a,.385,.19,e,.522,.885,L,.045,.010,.05);b.shell([[.50,a+.01,e-.01,.185,.33,.05],[.56,a,e,.165,.36,.06],[.72,a,e,.13,.33,.06],[.83,a+.02,e-.02,.115,.28,.05],[.875,a+.06,e-.06,.13,.235,.04]],L,.006);}
    const far=q=>{const k=new THREE.Color(q);return Math.abs(k.r-C.r)+Math.abs(k.g-C.g)+Math.abs(k.b-C.b)>.55;},T=HF.tint(b,[[0xd8b45a,0xe6dfce],[0xc4523e,0xe6dfce],[0x3f7686,0xd8b45a],[0xe6dfce,0x7a8a5a],[0xb06a45,0xd9cdb4]].filter(q=>far(q[0])&&far(q[1])).concat([[0xe6dfce,0x3a4a52]]).slice(0,4));b.pillow(-iw+.17,.70,.43,.38,.36,.15,-.30,.42,T[0]);if(n>1)b.pillow(iw-.17,.70,.43,.38,.36,.15,-.30,-.42,T[1]);
    b.st(7);for(const q of[-w+.08,w-.08])for(const k of[.08,.78])b.tube([q,0,k],[q,.14,k],.018,.030,8,0x3a2418);for(const q of n>1?[-iw*.5,iw*.5]:[0])b.seat(q,.52,Math.PI,.53);b.shade(0,.45,w*2+.6,1.5,.55);HF.sol(b,-w,w,0,.88);HF.end(b);},
  rug(b,x0,x1,z0,z1,c,c2){b.st(3);b.box(x0,.031,z0,x1,.038,z1,c,true);b.box(x0+.12,.038,z0+.12,x1-.12,.041,z1-.12,c2,true);b.box(x0+.2,.041,z0+.2,x1-.2,.044,z1-.2,c,true);},
  low(b,x,z,r,c){HF.at(b,x,z,0);const C=new THREE.Color(c||0x7c5232),D=C.clone().multiplyScalar(.8);b.st(7);b.tube([0,.385,0],[0,.40,0],r*.95,r,28,D);b.tube([0,.40,0],[0,.422,0],r,r,28,C);b.tube([0,.422,0],[0,.43,0],r,r*.98,28,C,true);b.tube([0,.335,0],[0,.387,0],r*.70,r*.70,20,D);for(let k=0;k<4;k++){const a=k*Math.PI/2+.785,u=Math.cos(a),v=Math.sin(a);b.tube([u*r*.80,0,v*r*.80],[u*r*.62,.385,v*r*.62],.015,.026,8,D);}b.tube([0,.13,0],[0,.148,0],r*.60,r*.60,20,C,true);b.tube([0,.148,0],[0,.13,0],r*.60,r*.60,20,D,true);b.shade(0,0,r*3,r*3,.45);HF.sol(b,-r*.75,r*.75,-r*.75,r*.75);HF.end(b);},
  table(b,x,z,w,d,c,chairs){HF.at(b,x,z,0);const C=new THREE.Color(c),D=C.clone().multiplyScalar(.84);b.st(7);b.soft(-w,.728,-d,w,.77,d,C,.012,0,.03);b.box(-w+.03,.727,-d+.03,w-.03,.730,d-.03,D,true);const a=w-.055,e=d-.055;for(const s of[-1,1]){b.box(-a+.02,.655,s*e-.012,a-.02,.73,s*e+.012,D,true);b.box(s*a-.012,.655,-e+.02,s*a+.012,.73,e-.02,D,true);}
    for(const s of[-1,1])for(const k of[-1,1]){b.box(s*a-.034,.60,k*e-.034,s*a+.034,.728,k*e+.034,C,true);b.shell([[0,s*a-.021,s*a+.021,k*e-.021,k*e+.021,.006],[.60,s*a-.034,s*a+.034,k*e-.034,k*e+.034,.006]],C,null,1);}b.shade(0,0,w*2+1,d*2+1,.5);HF.sol(b,-w,w,-d,d);HF.end(b);(b.laps=b.laps||[]).push([x,z,w,d,.77,0]);
    for(const[cx,cz,r]of chairs||[]){b.chair(x+cx,z+cz,r,0x6e452b);b.solids.push([x+cx-.2,x+cx+.2,z+cz-.2,z+cz+.2]);}},
  /* a run of kitchen: units, worktop, tiles, cupboards above. sink, hob, kettle are distances from the middle; fr puts the fridge at that end */
  kitchen(b,x,z,rot,w,o){HF.at(b,x,z,rot);const c=new THREE.Color(o.c),D=c.clone().multiplyScalar(.90),TP=o.top||0x9a6a42,SK=o.sink,near=(u,v)=>u!==undefined&&Math.abs(u-v)<.29;b.st(0);b.quad([-w,.1,.58],[w,.1,.58],[w,.88,.58],[-w,.88,.58],new THREE.Color(o.c).multiplyScalar(.45));b.quad([-w,.1,0],[-w,.1,.58],[-w,.88,.58],[-w,.88,0],c);b.quad([w,.1,.58],[w,.1,0],[w,.88,0],[w,.88,.58],c);b.box(-w,0,0,w,.1,.52,0x22252a);
    /* the worktop, with a hole for the sink */
    b.st(7);if(SK===undefined)b.box(-w-.02,.88,0,w+.02,.92,.62,TP,true);else{b.box(-w-.02,.88,0,SK-.25,.92,.62,TP,true);b.box(SK+.25,.88,0,w+.02,.92,.62,TP,true);b.box(SK-.25,.88,0,SK+.25,.92,.15,TP,true);b.box(SK-.25,.88,.49,SK+.25,.92,.62,TP,true);}
    /* doors with a drawer over each, plain under the hob and the sink */
    const n=Math.max(1,Math.round(w*2/.55)),M=o.metal||0xc9ccd0;b.st(0);const cuts=[-w,w];let ov=null;if(o.hob!==undefined){ov=[clamp(o.hob-.30,-w,w-.6),0];ov[1]=ov[0]+.60;cuts.push(...ov);}cuts.sort((p,q)=>p-q);
    for(let i=1;i<cuts.length;i++){const A=cuts[i-1],E=cuts[i];if(E-A<.12||ov&&Math.abs(A-ov[0])<.01&&Math.abs(E-ov[1])<.01)continue;const m=Math.max(1,Math.round((E-A)/.55));for(let k=0;k<m;k++){const a=A+k*(E-A)/m+.006,e=A+(k+1)*(E-A)/m-.006,s=near(SK,(a+e)/2);HF.front(b,a,e,.70,.865,.58,D,s?0:'b',M);if(!s&&(i*3+k)%4===1){HF.front(b,a,e,.415,.69,.58,D,'b',M);HF.front(b,a,e,.115,.405,.58,D,'b',M);}else HF.front(b,a,e,.115,.69,.58,D,k%2?'l':'r',M,.62);}}
    b.st(8);for(const[a,e,y0,y1]of hTiles(b,-w,w))b.quad([a,y0,.012],[e,y0,.012],[e,y1,.012],[a,y1,.012],o.tile||0xe4e2d6);
    if(o.up!==false){b.st(0);const u0=o.gap?[[-w,o.gap[0]],[o.gap[1],w]]:o.fan!==undefined?[[-w,o.fan-.32],[o.fan+.32,w]]:[[-w,w]];for(const[a,e]of u0)if(e-a>.3){b.box(a,1.45,0,e,2.12,.32,c,true);b.box(a-.01,2.12,0,e+.01,2.15,.35,D,true);const m=Math.max(1,Math.round((e-a)/.5));for(let k=0;k<m;k++)HF.front(b,a+k*(e-a)/m+.006,a+(k+1)*(e-a)/m-.006,1.46,2.11,.32,D,k%2?'l':'r',M,1.54);}
      if(o.fan!==undefined&&!o.gap){const q=o.fan;b.st(9);b.shell([[1.52,q-.29,q+.29,.0,.46,.01],[1.57,q-.29,q+.29,0,.46,.01],[1.57,q-.29,q+.29,0,.46,.01],[1.82,q-.13,q+.13,0,.24,.01],[1.82,q-.13,q+.13,0,.24,.01],[2.35,q-.13,q+.13,0,.24,.01]],0xaeb3b8,0,2);b.st(6);b.box(q-.12,1.512,.12,q+.12,1.52,.30,0xfff0d0,true);}}
    else for(const[A,E]of o.gap?[[-w,o.gap[0]],[o.gap[1],w]]:[[-w,w]])if(E-A>.3)for(const y of[1.5,1.85]){b.st(7);b.box(A+.03,y,.0,E-.03,y+.03,.24,0x7c5232,true);for(const q of[A+.12,E-.12])b.quad([q,y-.14,.0],[q,y,.18],[q,y,.0],[q,y,.0],0x5a3a22);b.st(0);const n=Math.floor((E-A-.1)/.14);for(let k=0;k<n;k++){const q=A+.12+k*.14;b.tube([q,y+.03,.12],[q,y+.03+.08+.05*(k%3),.12],.035,.04,9,[0xf0ece2,0x3f7686,0xc4523e,0x6b4226][k%4]);}}
    if(SK!==undefined){sinkAt(b,SK,.23,1.10,.345);const S=0xb4babe;b.st(9);b.shell([[.923,SK-.275,SK+.275,.125,.515,.05],[.928,SK-.27,SK+.27,.13,.51,.05],[.928,SK-.235,SK+.235,.165,.475,.05],[.92,SK-.225,SK+.225,.175,.465,.05],[.77,SK-.205,SK+.205,.195,.445,.05],[.755,SK-.18,SK+.18,.22,.42,.04]],S,-.004);b.tube([SK,.752,.32],[SK,.756,.32],.028,.028,10,0x5a6066,true);
      const T=0xd0d4d8;b.tube([SK,.92,.09],[SK,.96,.09],.024,.017,10,T);b.tube([SK,.96,.09],[SK,1.14,.09],.012,.012,8,T);for(let i=0;i<5;i++){const a=i/5*Math.PI,e=(i+1)/5*Math.PI;b.tube([SK,1.14+.07*Math.sin(a),.16-.07*Math.cos(a)],[SK,1.14+.07*Math.sin(e),.16-.07*Math.cos(e)],.012,.012,8,T);}b.tube([SK,1.14,.23],[SK,1.10,.23],.012,.013,8,T,true);b.tube([SK+.015,.975,.09],[SK+.07,1.0,.10],.007,.006,6,T,true);}
    if(o.hob!==undefined){const h=(ov[0]+ov[1])/2,q0=o.hob;b.st(9);b.soft(q0-.29,.920,.07,q0+.29,.932,.55,0x15171a,.004,0,.02);b.box(h-.295,.115,.58,h+.295,.865,.602,0x24272c,true);b.box(h-.27,.20,.602,h+.27,.70,.612,0x16181b,true);b.st(6);b.box(h-.20,.30,.612,h+.20,.58,.615,0x4a2a14,true);b.st(9);b.tube([h-.23,.665,.64],[h+.23,.665,.64],.010,.010,7,0xc9ccd0);for(const e of[-.2,.2])b.tube([h+e,.665,.61],[h+e,.665,.64],.007,.007,5,0xc9ccd0);for(let k=0;k<4;k++){const X=h-.20+k*.13;b.tube([X,.78,.60],[X,.78,.627],.020,.017,10,0xc9ccd0,true);}
      for(const q of[-.14,.14])for(const k of[.2,.42]){b.tube([q0+q,.93,k],[q0+q,.938,k],.075,.072,16,0x3a3d42,true);b.tube([q0+q,.938,k],[q0+q,.944,k],.035,.032,10,0x1c1e21,true);}const pc=HF.tint(b,[0xb03a2a,0x2f5a62,0xd89a3a,0x4a5a3a,0x2b2b2e]);b.tube([q0+.14,.944,.2],[q0+.14,1.05,.2],.088,.092,18,pc);b.tube([q0+.14,1.05,.2],[q0+.14,1.068,.2],.096,.05,18,pc,true);b.ball(q0+.14,1.078,.2,.014,0x22252a);for(const s of[-1,1])b.tube([q0+.14+s*.09,1.02,.2],[q0+.14+s*.125,1.03,.2],.010,.012,6,0x22252a,true);}
    if(o.kettle!==undefined){const q=o.kettle;b.st(9);b.tube([q,.92,.24],[q,.94,.24],.09,.09,16,0x22252a,true);b.tube([q,.94,.24],[q,1.06,.24],.085,.075,16,0xc9ccd0);b.tube([q,1.06,.24],[q,1.10,.24],.075,.045,16,0xc9ccd0,true);b.ball(q,1.112,.24,.017,0x22252a);b.tube([q+.07,1.0,.24],[q+.14,1.08,.24],.018,.011,8,0xc9ccd0);const H=[[-.075,.98],[-.13,1.0],[-.14,1.07],[-.065,1.10]];for(let i=1;i<4;i++)b.tube([q+H[i-1][0],H[i-1][1],.24],[q+H[i][0],H[i][1],.24],.010,.010,6,0x22252a);b.st(0);for(let k=0;k<3;k++){const X=q-.30-k*.10,Z=.22+(k%2)*.1,K=[0xc4523e,0xf0ece2,0x2f6a72][k];b.tube([X,.92,Z],[X,1.0,Z],.032,.037,12,K);b.tube([X,.985,Z],[X,.986,Z],.034,.034,12,0x3a2a20,true);b.tube([X+.034,.98,Z],[X+.058,.965,Z],.006,.006,5,K);b.tube([X+.058,.965,Z],[X+.034,.94,Z],.006,.006,5,K);}b.st(7);b.tube([q+.28,.92,.18],[q+.28,1.06,.18],.05,.052,12,0x8a5f3a);b.tube([q+.28,1.06,.18],[q+.28,1.08,.18],.055,.05,12,0x6a4529,true);}
    b.shade(0,.5,w*2+.5,1.5,.5);HF.sol(b,-w,w,0,.62);
    if(o.fr){const q=o.fr*(w+.34),F=new THREE.Color(o.frc||0xe8e6de),s=o.fr;b.st(9);b.box(q-.31,.0,.03,q+.31,.06,.52,0x2a2c30);b.box(q-.31,.05,0,q+.31,1.85,.56,F.clone().multiplyScalar(.9));for(const[y0,y1]of[[.07,1.165],[1.18,1.845]])b.soft(q-.31,y0,.565,q+.31,y1,.635,F,.018,0,.022);for(const[y0,y1]of[[.86,1.10],[1.25,1.49]]){const X=q-s*.255;b.tube([X,y0,.675],[X,y1,.675],.010,.010,7,0xb8bcc2,true);for(const y of[y0+.02,y1-.02])b.tube([X,y,.63],[X,y,.675],.008,.008,5,0xb8bcc2);}b.st(0);b.box(q+s*.02,1.52,.634,q+s*.02+.11,1.67,.637,0xf6efd8,true);b.box(q+s*.02+.045,1.655,.636,q+s*.02+.065,1.675,.645,0xc4523e,true);b.box(q-s*.06,1.36,.634,q-s*.06+.08,1.46,.637,0x9ec4d8,true);HF.sol(b,q-.31,q+.31,0,.64);}HF.end(b);},
  island(b,x,z,w,d,c,top){HF.at(b,x,z,0);const C=new THREE.Color(c),D=C.clone().multiplyScalar(1.1),n=Math.max(2,Math.round(w*2/.6));b.st(0);b.box(-w+.03,0,-d+.05,w-.03,.09,d-.05,0x22252a);b.box(-w,.08,-d,w,.88,d,C);for(let k=0;k<n;k++)HF.front(b,lerp(-w,w,k/n)+.02,lerp(-w,w,(k+1)/n)-.02,.12,.85,d,D);HF.end(b);HF.at(b,x,z,Math.PI);b.st(0);for(let k=0;k<n;k++){const a=lerp(-w,w,k/n)+.008,e=lerp(-w,w,(k+1)/n)-.008;HF.front(b,a,e,.69,.86,d,D,'b',0xc9ccd0);HF.front(b,a,e,.11,.68,d,D,k%2?'l':'r',0xc9ccd0,.6);}HF.end(b);
    HF.at(b,x,z,0);b.st(7);b.soft(-w-.05,.88,-d-.05,w+.05,.93,d+.22,top||0x9a6a42,.010,0,.03);b.quad([-w-.04,.881,-d-.04],[w+.04,.881,-d-.04],[w+.04,.881,d+.21],[-w-.04,.881,d+.21],top||0x9a6a42);b.shade(0,0,w*2+1,d*2+1.2,.5);HF.sol(b,-w,w,-d,d+.1);HF.end(b);
    for(const q of[-w*.5,w*.5]){HF.at(b,x+q,z+d+.52,0);b.st(9);b.tube([0,0,0],[0,.02,0],.19,.185,18,0x2b2b2e);b.tube([0,.02,0],[0,.035,0],.185,.05,18,0x2b2b2e,true);b.tube([0,.03,0],[0,.62,0],.025,.022,10,0x2b2b2e);for(let i=0;i<12;i++){const a=i/12*6.2832,e=(i+1)/12*6.2832;b.tube([Math.cos(a)*.15,.20,Math.sin(a)*.15],[Math.cos(e)*.15,.20,Math.sin(e)*.15],.010,.010,5,0xb8bcc2);}for(const a of[0,2.09,4.19])b.tube([0,.20,0],[Math.cos(a)*.15,.20,Math.sin(a)*.15],.008,.008,4,0xb8bcc2);b.st(7);b.tube([0,.60,0],[0,.635,0],.09,.16,16,0x7a4d2e);b.soft(-.17,.625,-.17,.17,.67,.17,0x8a5a36,.018,-.006,.17,6);b.seat(0,.05,0,.67,true);HF.sol(b,-.16,.16,-.16,.16);HF.end(b);}},
  /* wood stove on a slate, with a flue */
  stove(b,x,z,rot,ch){HF.at(b,x,z,rot);b.st(2);b.box(-.62,0,0,.62,.05,.95,0x3e4246,true);b.st(9);b.box(-.34,.18,.18,.34,.78,.62,0x1d1f22,true);for(const q of[-.28,.28])for(const k of[.24,.56])b.box(q-.03,.05,k-.03,q+.03,.18,k+.03,0x1d1f22);b.box(-.38,.78,.15,.38,.82,.66,0x26292d,true);b.tube([0,.82,.34],[0,ch,.34],.075,.075,12,0x1d1f22);b.st(0);b.box(-.24,.32,.62,.24,.68,.622,0x1a0d08,true);fireIn(b,0,.33,.66,.44,.34,{floor:.056,glow:.8});
    b.st(7);for(let k=0;k<9;k++)b.tube([.80+(k%3)*.13,.09+Math.floor(k/3)*.12,.10],[.80+(k%3)*.13,.09+Math.floor(k/3)*.12,.48],.058,.055,8,k%2?0x7a5236:0x8d6544,true);b.shade(.2,.5,2,1.4,.5);HF.sol(b,-.62,1.15,0,.72);HF.end(b);},
  /* big chimney breast with an open fire, or a range cooker in it */
  hearth(b,x,z,rot,ch,range){HF.at(b,x,z,rot);b.st(10);b.box(-1.15,0,0,-.72,1.5,.5,0xa39a88);b.box(.72,0,0,1.15,1.5,.5,0xa39a88);b.box(-1.15,1.5,0,1.15,ch,.5,0xa39a88);b.st(7);b.box(-1.25,1.40,.0,1.25,1.54,.62,0x4a2f1f,true);b.st(0);b.box(-.72,0,0,.72,1.4,.04,0x231c18);
    if(range){b.st(9);b.box(-.66,.08,.06,.66,.90,.62,0x2f5a4a);b.box(-.68,.90,.04,.68,.94,.64,0x1d1f22,true);for(const q of[-.34,.34]){b.box(q-.27,.2,.62,q+.27,.62,.64,0x3a6a58,true);b.box(q-.2,.66,.64,q+.2,.68,.67,0xd0d4d8,true);b.tube([q,.94,.32],[q,.96,.32],.2,.2,18,0xb8bcc0,true);}b.tube([-.34,.96,.32],[-.34,1.14,.32],.11,.08,14,0xb03a2a,true);b.tube([-.24,1.0,.32],[-.12,1.12,.32],.02,.012,6,0xb03a2a);}
    else{b.st(2);b.box(-1.15,0,0,1.15,.05,1.0,0x3e4246,true);b.st(7);for(let k=0;k<4;k++)b.tube([-.36+k*.05,.10+k*.05,.16+k*.05],[.36-k*.05,.10+k*.05,.26-k*.02],.05,.045,8,0x3a2418,true);fireIn(b,0,.13,.24,.98,.80,{floor:.056});}
    b.st(0);b.box(-.10,1.54,.12,.12,1.78,.2,0x5a3822);b.st(9);b.tube([-.85,1.54,.28],[-.85,1.78,.28],.03,.02,8,0xc9a45a,true);b.tube([.85,1.54,.28],[.85,1.72,.28],.05,.06,10,0x3f7686,true);b.shade(0,.5,3,1.6,.5);HF.sol(b,-1.15,1.15,0,range?.66:.55);HF.end(b);},
  tv(b,x,z,rot,w,c){HF.at(b,x,z,rot);w=w||.8;const C=new THREE.Color(c||0x6a4529),D=C.clone().multiplyScalar(1.14);b.st(7);for(const q of[-w+.08,w-.08])for(const k of[.07,.38])b.tube([q,0,k],[q,.12,k],.014,.024,7,0x3a2a20);b.box(-w,.11,.02,w,.485,.42,C,true);b.soft(-w-.03,.48,0,w+.03,.52,.47,0x7c5232,.010,0,.02);const n=w>.7?3:2;for(let k=0;k<n;k++)HF.front(b,lerp(-w,w,k/n)+.012,lerp(-w,w,(k+1)/n)-.012,.13,.47,.42,D,n===3&&k===1?'d':k?'l':'r');
    b.st(0);b.soft(-w*.72,.66,.125,w*.72,.66+w*.82,.16,0x101114,.008,0,.012);b.box(-.05,.53,.12,.05,.68,.15,0x101114);b.soft(-.20,.52,.06,.20,.535,.24,0x17181c,.006,0,.04);b.st(9);b.box(-w*.69,.685,.161,w*.69,.635+w*.82,.163,0x1a1d24,true);b.shade(0,.25,w*2+.5,1.1,.5);HF.sol(b,-w,w,0,.46);HF.end(b);},
  shelf(b,x,z,rot,w,h,r){HF.at(b,x,z,rot);b.st(7);b.box(-w,0,0,w,h,.03,0x5a3822);for(const s of[-1,1])b.box(s*w-.03,0,0,s*w+.03,h,.28,0x6a4529,true);for(let y=.06;y<h-.1;y+=.36){b.st(7);b.box(-w,y,0,w,y+.03,.28,0x7c5232,true);b.st(0);for(let q=-w+.08;q<w-.1;){const t=.028+r()*.03,H=.19+r()*.10;if(r()<.88)b.box(q,y+.03,.05,q+t,y+.03+H,.22,_p(r,[0xc4523e,0x2f6a9a,0x3c8a5a,0xd8a23a,0x7a4a9a,0x2a2c30,0xe0dccf,0x8a6a4a]),true);else q+=.1;q+=t+.004;}}b.st(7);b.box(-w-.03,h,0,w+.03,h+.03,.30,0x7c5232,true);b.shade(0,.2,w*2+.4,.9,.5);HF.sol(b,-w,w,0,.3);HF.end(b);},
  /* a tub you can fill and get into (baths.js): rounded, with a rolled rim and the taps standing on it. The water is a flat rectangle, so the inside corners stay inside the wall */
  bath(b,x,z,rot,claw){HF.at(b,x,z,rot);const W=0xf4f2ec,y=claw?.62:.56,b0=claw?.20:0,r=(h,x_,z0,z1,c)=>[h,-x_,x_,z0,z1,c];b.st(9);
    b.shell([...(claw?[r(b0-.02,.60,.22,.62,.16),r(b0+.02,.74,.12,.72,.20),r(b0+.08,.79,.075,.765,.22)]:[r(0,.79,.05,.79,.10),r(.10,.79,.05,.79,.10),r(.10,.79,.05,.79,.10),r(.10,.81,.04,.80,.12),r(.10,.81,.04,.80,.12)]),r(y-.05,.82,.04,.80,claw?.25:.14),r(y-.005,.835,.025,.815,claw?.26:.16),r(y+.005,.86,.0,.84,claw?.28:.17),r(y+.03,.863,-.0,.843,claw?.28:.17),r(y+.05,.845,.015,.825,claw?.27:.16),r(y+.05,.735,.10,.72,.17),r(y+.03,.712,.118,.702,.16),r(b0+.16,.705,.125,.695,.15),r(b0+.09,.675,.155,.665,.14),r(b0+.071,.62,.20,.62,.10)],W,0,5);
    b.tube([.45,b0+.0715,.41],[.45,b0+.074,.41],.03,.028,10,0xb8bcc2,true);
    if(claw){const G=0xc9a45a;for(const s of[-1,1])for(const k of[.17,.67]){const e=k<.4?-1:1;b.tube([s*.64,b0+.06,k],[s*.70,.12,k+e*.03],.045,.026,8,G);b.tube([s*.70,.12,k+e*.03],[s*.70,.04,k+e*.05],.026,.024,8,G);b.ball(s*.70,.034,k+e*.055,.036,G,.034);}}
    b.st(9);const T=0xd0d4d8;b.tube([.79,y+.05,.41],[.79,y+.25,.41],.018,.016,8,T);b.ball(.79,y+.25,.41,.018,T);b.tube([.79,y+.25,.41],[.62,y+.24,.41],.016,.015,8,T);b.tube([.625,y+.245,.41],[.625,y+.205,.41],.016,.014,8,T,true);for(const q of[-.11,.11]){b.tube([.79,y+.05,.41+q],[.79,y+.12,.41+q],.016,.014,7,T);b.tube([.79,y+.13,.38+q],[.79,y+.13,.44+q],.010,.010,6,T);b.tube([.76,y+.13,.41+q],[.82,y+.13,.41+q],.010,.010,6,T);}
    /* a towel over the side, and the soap */
    const C=new THREE.Color(HF.tint(b,[0xc4523e,0xe6dcc4,0x4d7a80,0x8a9a68,0xd8a85a,0x6a5a7a])),D=C.clone().lerp(_gc.set(0xf6f0e2),.6);b.st(3);b.shell([[y-.30,-.48,.06,.845,.862,.004],[y+.03,-.48,.06,.846,.872,.006],[y+.066,-.48,.06,.826,.858,.006],[y+.070,-.48,.06,.72,.84,.006],[y+.058,-.48,.06,.70,.72,.004]],C,0);for(const h of[.24,.20])b.box(-.482,y-h,.8455,.062,y-h+.02,.8745,D,true);b.st(0);b.soft(.28,y+.048,.745,.36,y+.072,.795,0xe8c8b8,.010,.004,.02);b.shade(0,.4,2.2,1.4,.5);HF.sol(b,-.84,.84,0,.84);HF.end(b);(b.wash=b.wash||[]).push({k:'bath',x,z,rot:rot||0,y,f:b0+.075});},
  basin(b,x,z,rot,c){HF.at(b,x,z,rot);const C=new THREE.Color(c||0x5b7c6e),D=C.clone().multiplyScalar(1.12),T=0xd0d4d8;b.st(0);b.box(-.31,0,.03,.31,.09,.37,0x24262a);b.box(-.34,.08,.02,.34,.80,.41,C,true);for(const s of[-1,1])HF.front(b,s<0?-.33:.004,s<0?-.004:.33,.10,.785,.41,D,s<0?'r':'l',T,.68);b.st(12);b.soft(-.38,.80,0,.38,.845,.47,0xece8de,.010,0,.02);b.st(9);b.shell([[.845,-.15,.15,.15,.35,.10],[.87,-.19,.19,.11,.39,.14],[.935,-.235,.235,.075,.425,.17],[.945,-.23,.23,.08,.42,.17],[.94,-.215,.215,.095,.405,.155],[.89,-.17,.17,.135,.365,.115],[.862,-.09,.09,.20,.30,.05]],0xf6f4ee,-.003,5);b.tube([0,.859,.25],[0,.864,.25],.020,.020,10,0x9aa0a6,true);
    b.tube([0,.845,.045],[0,.87,.045],.026,.018,10,T);b.tube([0,.87,.045],[0,1.06,.045],.013,.013,8,T);b.ball(0,1.06,.045,.014,T);b.tube([0,1.06,.045],[0,1.045,.19],.013,.011,8,T);b.tube([0,1.05,.188],[0,1.015,.19],.012,.011,8,T,true);b.tube([.012,.92,.045],[.065,.945,.05],.007,.006,6,T,true);
    b.st(0);const q=.295;b.tube([q,.845,.12],[q,.935,.12],.028,.032,10,HF.tint(b,[0x3f7686,0xd8a23a,0xf0ece2,0xc4523e]));b.tube([q-.008,.88,.12],[q-.02,1.02,.125],.005,.005,4,0xf6f4ee);b.box(q-.03,1.01,.115,q-.012,1.035,.13,0x4a8aa0,true);b.tube([-q,.845,.12],[-q,.95,.12],.026,.026,10,0xe8dcc4,true);b.st(9);b.tube([-q,.95,.12],[-q,.985,.12],.006,.006,5,T);b.tube([-q,.985,.12],[-q,.985,.155],.006,.006,5,T,true);
    mirGlass(b,[x,0,z,rot||0],1.22,.026,.64,.70,{d:.016});b.st(9);for(const q of[-.34,.34])b.box(q-.02,1.20,.0,q+.02,1.94,.05,0xc9b26a);for(const h of[1.20,1.92])b.box(-.34,h-.0,0,.34,h+.02,.05,0xc9b26a,true);b.box(-.24,1.975,.0,.24,2.045,.06,0xb8a060,true);b.st(6);b.soft(-.22,1.98,.05,.22,2.04,.10,0xfff0d0,.02);b.shade(0,.25,1.1,.9,.45);HF.sol(b,-.36,.36,0,.46);HF.end(b);},
  loo(b,x,z,rot){HF.at(b,x,z,rot);const W=0xf6f4ee,o=(y,w,z0,z1,c)=>[y,-w,w,z0,z1,c];b.st(9);b.shell([o(0,.115,.10,.50,.10),o(.03,.11,.10,.49,.10),o(.16,.10,.10,.47,.10),o(.28,.15,.12,.56,.14),o(.37,.185,.15,.615,.17),o(.392,.185,.15,.615,.17),o(.398,.175,.16,.605,.165)],W,0,5);
    /* the seat and its lid, down; the cistern with a lever and a spare roll */
    b.soft(-.188,.398,.175,.188,.416,.622,0xefebdf,.006,0,.175,5);b.soft(-.184,.418,.17,.184,.438,.618,W,.010,.004,.17,5);for(const s of[-.08,.08])b.tube([s-.02,.425,.175],[s+.02,.425,.175],.013,.013,8,0xc9ccd0,true);b.soft(-.20,.37,0,.20,.79,.165,W,.025,0,.035);b.soft(-.215,.785,0,.215,.825,.18,W,.012,0,.03);b.tube([-.13,.72,.165],[-.13,.72,.185],.014,.014,8,0xd0d4d8,true);b.tube([-.13,.72,.182],[-.055,.71,.186],.007,.006,6,0xd0d4d8,true);b.st(3);b.tube([.12,.825,.085],[.12,.925,.085],.05,.05,14,0xfaf8f2,true);b.st(0);b.tube([.12,.9252,.085],[.12,.9256,.085],.018,.018,10,0x9a8468,true);b.shade(0,.3,.9,.9,.45);HF.sol(b,-.22,.22,0,.6);HF.end(b);},
  shower(b,x,z,rot){HF.at(b,x,z,rot);b.st(0);b.box(-.46,0,0,.46,.044,.92,0xf4f2ec);b.st(8);b.quad([-.46,.1,.015],[.46,.1,.015],[.46,2.1,.015],[-.46,2.1,.015],0x8fb8bc);b.st(9);b.box(-.05,.044,.42,.05,.048,.52,0x8d9398,true);b.box(-.07,1.0,.02,.07,1.1,.06,0xd0d4d8);b.tube([.0,1.0,.05],[0,2.0,.05],.014,.014,6,0xd0d4d8);b.tube([0,2.0,.05],[0,1.96,.26],.014,.014,6,0xd0d4d8);b.tube([0,1.97,.26],[0,1.94,.26],.02,.10,14,0xd0d4d8,true);for(const q of[-.46,.46])b.box(q-.012,.1,.90,q+.012,2.0,.924,0xb8bcc2,true);b.box(-.46,1.98,.90,.46,2.0,.924,0xb8bcc2,true);HF.sol(b,-.48,.48,.90,.94);HF.end(b);(b.wash=b.wash||[]).push({k:'shower',x,z,rot:rot||0});b.gl.push([x,z,rot||0,-.46,.46,.1,2.0,.912]);},
  /* a coat on a peg, in whatever space b is in: X where along the wall, C its colour, D the sleeves */
  coat(b,X,C,D,top){const o=(y,w,z0,z1,r)=>[y,X-w,X+w,z0,z1,r];b.st(3);b.shell([o(.72,.165,.035,.175,.06),o(.73,.17,.03,.18,.06),o(1.05,.155,.035,.165,.06),o(1.40,.158,.045,.150,.05),o(1.455,.135,.05,.140,.04),o(1.485,.075,.055,.13,.035),o(1.50,.062,.055,.13,.03),o(1.545,.066,.045,.135,.03)],C,0);for(const s of[-1,1]){b.tube([X+s*.12,1.40,.10],[X+s*.165,1.16,.125],.052,.050,9,D);b.tube([X+s*.165,1.16,.125],[X+s*.16,.88,.13],.050,.040,9,D);b.tube([X+s*.16,.88,.13],[X+s*.16,.86,.13],.043,.043,9,C,true);}b.box(X-.005,.76,.166,X+.005,1.42,.183,D,true);b.st(9);for(let k=0;k<4;k++)b.ball(X+.02,.90+k*.14,.178-.006*k,.010,0xd8d2c0);},
  /* pegs with a jacket and a scarf, a shelf with your keys and the paint cards, boots underneath */
  pegs(b,x,z,rot,c){HF.at(b,x,z,rot);const C=new THREE.Color(c||0x24344a),D=C.clone().multiplyScalar(.82);b.st(7);b.soft(-.55,1.5,0,.55,1.62,.03,0x7c5232,.008,0,.01);b.box(-.03,1.1,0,.55,1.13,.20,0x7c5232,true);for(const s of[.06,.46])b.box(s-.012,1.0,0,s+.012,1.1,.13,0x6a4529);b.st(9);for(const q of[-.42,-.14,.14,.42]){b.tube([q,1.55,.03],[q,1.575,.10],.009,.009,6,0xc9b26a);b.ball(q,1.58,.105,.016,0xc9b26a);}
    /* the coat hangs by its collar: narrow at the shoulders, fuller at the hem, a sleeve each side */
    HF.coat(b,-.42,C,D);
    const S=new THREE.Color(HF.tint(b,[0xc4523e,0xd8a23a,0x3f7686,0x7a8a4a])),F=S.clone().lerp(_gc.set(0xf2ead8),.65);b.st(3);for(const[u,y0,zz]of[[-.185,.80,.05],[-.115,.98,.075]])for(let k=0;k<6;k++){const a=lerp(y0,1.56,k/6),e=lerp(y0,1.56,(k+1)/6);b.box(u-.04,a,zz,u+.04,e,zz+.03,k===1?F:S,true);}b.soft(-.225,1.53,.03,-.075,1.60,.125,S,.02);
    b.st(9);b.tube([.15,1.13,.1],[.15,1.17,.1],.07,.09,16,0x3f7686);b.tube([.15,1.165,.1],[.15,1.166,.1],.082,.082,14,0x2c5662,true);b.ball(.15,1.18,.10,.02,0xd8b45a);b.st(0);for(let k=0;k<4;k++)b.box(.30+k*.05,1.13,.06+k*.012,.42+k*.05,1.135+k*.004,.16+k*.012,[0xa9b79a,0xd3a94c,0xc98463,0x6f8499][k],true);
    for(const q of[-.36,-.23]){const B=0x2a2320;b.shell([[0,q-.052,q+.052,.045,.32,.05],[.02,q-.052,q+.052,.045,.32,.05],[.02,q-.052,q+.052,.045,.32,.05]],0x15130f,null);b.shell([[.02,q-.048,q+.048,.05,.312,.048],[.07,q-.050,q+.050,.05,.312,.048],[.10,q-.046,q+.046,.05,.27,.045],[.13,q-.043,q+.043,.05,.17,.042],[.27,q-.047,q+.047,.045,.165,.045]],B,-.05);}HF.end(b);},
  /* a pair of curtains you can draw: made in buildLevel (drapes), a pole here */
  curtain(b,ax,at,a,e,y0,y1,s,c){(b.drapes=b.drapes||[]).push({ax,at,a,e,y0,y1,s,c});b.st(9);ax==='x'?b.tube([a-.4,y1+.03,at+s*.09],[e+.4,y1+.03,at+s*.09],.014,.014,6,0xb08a4a):b.tube([at+s*.09,y1+.03,a-.4],[at+s*.09,y1+.03,e+.4],.014,.014,6,0xb08a4a);},
  lamp(b,x,z,y,ch,c){b.st(0);b.tube([x,y+.18,z],[x,ch,z],.007,.007,4,0x1c1c1c);b.st(9);b.tube([x,y,z],[x,y+.2,z],.2,.05,16,c||0x26392f);b.st(6);b.quadDisc(x,y+.03,z,.155,0xffd08a);},
  floorlamp(b,x,z){HF.at(b,x,z,0);b.st(9);b.tube([0,0,0],[0,.055,0],.15,.14,14,0x2b2b2e,true);b.tube([0,.03,0],[0,1.45,0],.014,.014,6,0x2b2b2e);b.st(6);b.tube([0,1.38,0],[0,1.68,0],.19,.13,16,0xffdfa8);b.shade(0,0,.8,.8,.4);HF.sol(b,-.12,.12,-.12,.12);HF.end(b);},
  pic(b,g,k,w,x,y,z,ry,set){const h=w*.7,t=typeof k==='number'?landscapeTex(k):k,m=picMesh(g,t,w,h,x,y,z,ry);if(b.hrL)(b.hrL.hang||(b.hrL.hang=[])).push({m,t,w,x,y,z,ry,set:!!set});const c=Math.cos(ry),s=Math.sin(ry),e=(u,v,uu,vv)=>{b.at(x-s*.012,y,z-c*.012,ry);b.st(7);b.box(u,v,-.012,uu,vv,.02,0x3a2a1e,true);b.m=null;};e(-w/2-.04,-h/2-.04,-w/2,h/2+.04);e(w/2,-h/2-.04,w/2+.04,h/2+.04);e(-w/2,-h/2-.04,w/2,-h/2);e(-w/2,h/2,w/2,h/2+.04);},
  helmet(b,x,y,z,c){b.st(0);b.ball(x,y+.14,z,.145,c);}
};

/* ---- from plan to walls ----
   wall: {ax:'x' runs along x at z=at | 'z' runs along z at x=at, a, b, t thickness, out: +1/-1 which side is outdoors (0 indoors), h: holes}
   hole: {a,b,y0,y1,k:'win'|'door'|'gap', leaf:{hi:'a'|'b' hinge end, s: side it swings to, c colour, n name, glass}} */
const hCut=(a,b,y0,y1,holes,xs)=>{const us=[a,b,...(xs||[])];for(const h of holes)us.push(h.a,h.b);const U=[...new Set(us.filter(u=>u>=a&&u<=b))].sort((p,q)=>p-q),out=[];
  for(let i=1;i<U.length;i++){const m=(U[i-1]+U[i])/2;if(U[i]-U[i-1]<.002)continue;let y=y0;for(const h of holes.filter(h=>h.a<m&&h.b>m).sort((p,q)=>p.y0-q.y0)){if(h.y0>y)out.push([U[i-1],U[i],y,Math.min(h.y0,y1)]);y=Math.max(y,h.y1);}if(y<y1)out.push([U[i-1],U[i],y,y1]);}return out;};
const hSpan=(w,holes)=>hCut(w.a,w.b,0,.2,holes.filter(h=>h.y0<.1));
/* one face of a wall: s is which way it looks, p how far along the other axis */
function hFace(b,ax,p,s,u0,u1,y0,y1,c,fa,fb,up){const A=(u,y)=>ax==='x'?[u,y,p]:[p,y,u],fl=(ax==='x')===(s>0),q=fl?[[u0,y0],[u1,y0],[u1,y1],[u0,y1]]:[[u1,y0],[u0,y0],[u0,y1],[u1,y1]];b.quad(...q.map(k=>A(...k)),c,fa&&q.map(([u,y])=>[u+40,y+(up??2),fa[0],fa[1]]),fb);}
const hBox=(b,ax,p0,p1,u0,u1,y0,y1,c)=>{const a=Math.min(p0,p1),e=Math.max(p0,p1);ax==='x'?b.box(u0,y0,a,u1,y1,e,c,true):b.box(a,y0,u0,e,y1,u1,c,true);};
/* a building raised in slices keeps its own lamps, fences and so on (HX) between them, whatever else goes up meanwhile */
function*hxOwn(it){let mine=null;for(;;){const was={...HX};if(mine)Object.assign(HX,mine);let r;try{r=it.next();mine={...HX};}finally{Object.assign(HX,was);}if(r.done)return r.value;yield;}}
/* all of a floor at once, or (buildLevelG) in slices, for a building that goes up while you're riding past */
/* the set of three (js/housepics.js): looks along every wall for the best stretch with wall behind it, nothing on it, nothing taller than a sofa against it and room to stand */
function*hpHang(b,g,L,B,roomAt){let best=null;const Y=1.62,all=[...(b.past||[]),b];
  /* and the walls that aren't in the list, where a picture's been hung on one */
  const more=(L.hang||[]).map(q=>{const X=Math.abs(Math.cos(q.ry))>.7,f=X?Math.sign(Math.cos(q.ry)):Math.sign(Math.sin(q.ry)),c=X?q.x:q.z;return{ax:X?'x':'z',at:(X?q.z:q.x)-f*.02,t:0,a:c-2.2,b:c+2.2,s:f};});
  for(const w of[...L.walls,...more]){if(w.ghost)continue;const X=w.ax==='x';for(const s of[-1,1]){if(w.out===s||w.s&&w.s!==s)continue;yield;const at=w.at+s*(w.t||(w.out?.3:.12))/2,back=[],bad=[],badV=[];
      for(const{p,i:I}of all)for(let i=0;i<I.length;i+=3){let u0=1e9,u1=-1e9,y0=1e9,y1=-1e9,n0=1e9,n1=-1e9;for(let k=0;k<3;k++){const q=I[i+k]*3,u=p[X?q:q+2],y=p[q+1],n=(p[X?q+2:q]-at)*s;if(u<u0)u0=u;if(u>u1)u1=u;if(y<y0)y0=y;if(y>y1)y1=y;if(n<n0)n0=n;if(n>n1)n1=n;}if(y1<1.10||y0>2.14||u1<w.a-.1||u0>w.b+.1||n1<-.055||n0>.34)continue;if(n0>-.055&&n1<.012)back.push([u0,u1,y0,y1]);else(y1<1.38||y0>1.88?badV:bad).push([u0,u1]);}
      /* scrolls and the like, that are meshes of their own */g.traverse(m=>{if(!m.isMesh||!m.userData.pic)return;const q=m.position,W=m.geometry.parameters.width/2+.12,c=X?q.x:q.z;if(Math.abs((X?q.z:q.x)-at)<.15)bad.push([c-W,c+W]);});
      if(!back.length)continue;for(const d of b.drapes||[])if((d.ax==='x')===X&&Math.abs(d.at-at)<.35)bad.push([d.a-.5,d.e+.5]);for(const q of L.hang||[])if(Math.abs((X?q.z:q.x)-at)<.1){const c=X?q.x:q.z;bad.push([c-q.w/2-.18,c+q.w/2+.18]);}
      /* side by side, a bit smaller side by side, or one above another where there's only a strip of wall */for(const k of[1,.8,.7]){const V=k===.7,W=V?.24:.71*k;for(let u=w.a+W+.12;u<=w.b-W-.12;u+=.1){if(bad.some(q=>q[1]>u-W&&q[0]<u+W)||V&&badV.some(q=>q[1]>u-W&&q[0]<u+W))continue;let ok=true;for(let i=-2;i<=2&&ok;i++)for(const y of V?[1.14,1.6,2.10]:[1.42,1.84])if(!back.some(q=>u+i*W/2>=q[0]-.01&&u+i*W/2<=q[1]+.01&&y>=q[2]-.01&&y<=q[3]+.01)){ok=false;break;}if(!ok)continue;
          const P_=(du,n)=>X?[u+du,at+s*n]:[at+s*n,u+du],r=roomAt(...P_(0,.4)),z4=P_(0,.6);if(!r||!L.zones.some(q=>z4[0]>q[0]&&z4[0]<q[1]&&z4[1]>q[2]&&z4[1]<q[3]))continue;/* not in the bathroom, and not up against a door or a corner */let sc=(k===1?1.5:V?-3:0)-((b.wash||[]).some(q=>q.x>r.x0&&q.x<r.x1&&q.z>r.z0&&q.z<r.z1)?2.6:0)+1.2*Math.min(.5,...bad.map(q=>Math.max(q[0]-u-W,u-W-q[1])),u-W-w.a,w.b-u-W)+Math.min(1.5,(r.x1-r.x0)*(r.z1-r.z0)*.03);for(const[du,n,v]of[[0,.75,1.2],[-.5,1.1,.4],[.5,1.1,.4]]){const[x,z]=P_(du,n);if(!roomAt(x,z)||[...L.rects,...b.solids].some(q=>x>q[0]-.25&&x<q[1]+.25&&z>q[2]-.25&&z<q[3]+.25))sc-=v;}
          if(!best||sc>best.sc+.001)best={sc,k,V,P_,ry:X?(s>0?0:Math.PI):(s>0?Math.PI/2:-Math.PI/2),fl:X?s:-s};}if(best&&best.k===1)break;}}}
  if(!best)return;B.picSet=true;const own=(L.hang||[]).map(q=>q.t),T=[0,1,2].map(i=>own.length>1?own[i%own.length]:[3,1,2][i]),k=best.k;[-1,0,1].forEach((e,i)=>{const[x,z]=best.P_(best.V?0:e*best.fl*.495*k,.02);HF.pic(b,g,T[i],best.V?.36:(e?.32:.44)*k,x,best.V?Y-e*.335:Y,z,best.ry,true);});}
function buildLevel(B,li){for(const _ of buildLevelG(B,li));}
function*buildLevelG(B,li){
  const L=B.levels[li],g=new THREE.Group(),b=new Room(),e=new GB(true),gl=new GB(),ch=L.ch,hi=Math.max(ch,...L.rooms.map(r=>r.open||0));b.ch=ch;b.gl=[];b.lw=L.walls;g.position.y=L.y;B.g.add(g);
  const inner=new THREE.Group();g.add(inner);L.g=g;L.inner=inner;L.rects=[];L.wins=[];
  const roomAt=(x,z)=>L.rooms.find(r=>x>r.x0-.01&&x<r.x1+.01&&z>r.z0-.01&&z<r.z1+.01);
  /* floors and ceilings, leaving the stairwell open */
  const S=B.stairs,hole=(r,hi)=>S&&(hi?li===1:li===0)&&r.x0<S.x1&&r.x1>S.x0&&r.z0<S.z0&&r.z1>S.z1;
  const slab=(r,y,up,st,c)=>{const q=(x0,x1,z0,z1)=>{if(x1-x0<.01||z1-z0<.01)return;b.st(st);up?b.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],c):b.quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],c);};
    if(!hole(r,up)){q(r.x0,r.x1,r.z0,r.z1);return;}const X0=Math.max(r.x0,S.x0),X1=Math.min(r.x1,S.x1),Z0=Math.max(r.z0,S.z1),Z1=Math.min(r.z1,S.z0);q(r.x0,X0,r.z0,r.z1);q(X1,r.x1,r.z0,r.z1);q(X0,X1,r.z0,Z0);q(X0,X1,Z1,r.z1);};
  for(const r of L.rooms){if(!r.void)slab(r,.03,true,...r.floor);if(!r.void&&!r.open)slab(r,ch,false,5,r.ceil||0xf3eee2);}
  /* the thickness of the floor above, round the stairwell */
  if(S&&!li&&!S.open){const y0=ch-.01,y1=S.yb-S.ya+.03,c=0xe6dfce,zt=B.yu?Math.min(S.z0,Math.max(...B.levels[1].rooms.filter(r=>r.x0<S.x1&&r.x1>S.x0).map(r=>r.z1))):S.z0;/* no further than there's a floor up there */b.st(5);if(zt===S.z0)hFace(b,'x',S.z0,-1,S.x0,S.x1,y0,y1,c);hFace(b,'x',S.z1,1,S.x0,S.x1,y0,y1,c);hFace(b,'z',S.x0,1,S.z1,zt,y0,y1,c);hFace(b,'z',S.x1,-1,S.z1,zt,y0,y1,c);}
  for(const w of L.walls){const T=w.t||(w.out?.3:.12),H=w.h||[],SK=L.trim||0xe9e4d8;
    /* a side wall reaches round to the outer face of the front and back ones, or there's a slit up every corner */
    const cn=(u,d)=>{if(w.out&&w.ax==='z'&&w.ea===undefined)for(const q of L.walls)if(q.out===d&&q.ax==='x'&&w.at>q.a-.7&&w.at<q.b+.7){const f=q.at+d*(q.t||.3)/2,e=(f-u)*d;if(e>.01&&e<.65)return f;}return u+d*(d<0?w.ea||0:w.eb||0);};
    let WA=w.a,WB=w.b;const caps=[];if(B.yu&&!w.out)for(const[u,d]of[[w.a,-1],[w.b,1]]){/* an inside wall has an end: shut it if it stops in the room, and take it round the corner if another one meets it there */
      const q=L.walls.find(q=>q!==w&&q.ax!==w.ax&&Math.abs(u-q.at)<(q.t||(q.out?.3:.12))/2+.04&&w.at>q.a-.2&&w.at<q.b+.2),Q=q&&(q.t||.12)/2;if(q&&(q.out||q.a<=w.at-T/2+.011&&q.b>=w.at+T/2-.011))continue;if(q&&w.ax==='z')continue;const e=q?q.at+d*Q:u;if(d<0)WA=e;else WB=e;caps.push([e,d]);}
    const xs=[];for(const r of L.rooms)xs.push(...(w.ax==='x'?[r.x0,r.x1]:[r.z0,r.z1]));
    for(const s of[-1,1]){const p=w.at+s*T/2;
      if(w.out===s){for(const[u0,u1,y0,y1]of hCut(cn(w.a,-1),cn(w.b,1),w.y0??0,w.top||ch,H))hFace(e,w.ax,p,s,u0,u1,y0,y1,B.wallC,[B.wallS,B.seed],[30,60],L.fy);continue;}
      for(const[u0,u1,y0,yy]of hCut(WA,WB,0,hi,H,xs)){const m=(u0+u1)/2,r=roomAt(w.ax==='x'?m:p+s*.1,w.ax==='x'?p+s*.1:m);if(!r)continue;const top=r.open||ch;if(y0>=top-.001)continue;const y1=Math.min(yy,top);const D=w.fin?null:r.dado,F=w.fin||r.wall;
        const put=(a,c,f)=>{if(c-a<.005)return;b.st(f[0]);hFace(b,w.ax,p,s,u0,u1,a,c,f[1]);};
        if(D){const d=r.dh||1.0;put(y0,Math.min(y1,d),D);put(Math.max(y0,d),y1,F);if(y0<=d&&y1>d){b.st(0);hBox(b,w.ax,p,p+s*.02,u0,u1,d,d+.05,SK);}}else put(y0,y1,F);
        if(y0<.01){b.st(0);hBox(b,w.ax,p,p+s*.018,u0,u1,0,.11,SK);}}}
    for(const[e,d]of caps){const at=(k,o)=>w.ax==='x'?roomAt(e+d*k,w.at+o):roomAt(w.at+o,e+d*k),r=at(.1,0)||at(-.1,T/2+.1)||at(-.1,-T/2-.1);if(!r)continue;const o=w.ax==='x'?'z':'x',top=Math.max(...[at(-.1,T/2+.1),at(-.1,-T/2-.1),r].map(q=>q?q.open||ch:0)),D=w.fin?null:r.dado,F=w.fin||r.wall,h=D?r.dh||1:0;
      if(D){b.st(D[0]);hFace(b,o,e,d,w.at-T/2,w.at+T/2,0,h,D[1]);b.st(0);hBox(b,o,e,e+d*.02,w.at-T/2-.02,w.at+T/2+.02,h,h+.05,SK);}b.st(F[0]);hFace(b,o,e,d,w.at-T/2,w.at+T/2,h,top,F[1]);b.st(0);hBox(b,o,e,e+d*.018,w.at-T/2-.018,w.at+T/2+.018,0,.11,SK);}
    /* frames, sills and glass */
    for(const h of H){const f=(p0,p1,m)=>{const q=(u0,u1,y0,y1)=>hBox(m,w.ax,p0,p1,u0,u1,y0,y1,h.fc||(m===e?0xc4bfb2:SK)),j=.055;q(h.a-j,h.a+.02,h.y0,h.y1+j);q(h.b-.02,h.b+j,h.y0,h.y1+j);q(h.a,h.b,h.y1-.02,h.y1+j);if(h.k==='win'){q(h.a-j-.03,h.b+j+.03,h.y0-.05,h.y0+.02);const n=h.n||Math.max(1,Math.round((h.b-h.a)/.9));for(let i=1;i<n;i++){const u=lerp(h.a,h.b,i/n);q(u-.022,u+.022,h.y0,h.y1);}if(h.bar){const y=lerp(h.y0,h.y1,.5);q(h.a,h.b,y-.018,y+.018);}}};
      if(h.k==='lift'){b.st(9);b.box(h.a,-.03,w.at-T/2-.06,h.b,.034,w.at+T/2+.02,0x8a8e94,true);const p=w.at+T/2;for(const[a,c,y0,y1]of[[h.a-.1,h.a,0,h.y1+.1],[h.b,h.b+.1,0,h.y1+.1],[h.a,h.b,h.y1,h.y1+.1]])hBox(b,w.ax,w.at-T/2,p+.03,a,c,y0,y1,0xb8bcc2);continue;}
      b.st(0);if(w.out){/* the inside's lining and the outside's meet in the middle: where they overlapped, they flickered */f(w.at-w.out*(T/2+.03),w.at,b);f(w.at,w.at+w.out*(T/2+.03),e);if(h.k==='win'||h.k==='glass'){const m=w.at;hFace(gl,w.ax,m,1,h.a,h.b,h.y0,h.y1,0xffffff);const x=w.ax==='x'?(h.a+h.b)/2:w.at-w.out*.25,z=w.ax==='x'?w.at-w.out*.25:(h.a+h.b)/2;L.wins.push([x,(h.y0+h.y1)/2+.2,z,clamp((h.b-h.a)*(h.y1-h.y0)*.42,.35,1.25)]);}}
      else f(w.at-T/2-.025,w.at+T/2+.025,b);
      if((h.leaf||B.yu&&h.k==='gap'&&!h.y0)&&w.out){b.st(7);hBox(b,w.ax,w.at-T/2-.01,w.at+T/2+.01,h.a,h.b,-.05,.034,0x6a4a30);}
      if(h.leaf)doorLeaf(B,li,w,h);}
    /* what you bump into: everything but the doorways */
    if(!w.ghost)for(const[u0,u1]of hSpan(w,H.filter(h=>h.k!=='win'&&(h.k!=='glass'||h.leaf))))L.rects.push(w.ax==='x'?[u0,u1,w.at-T/2,w.at+T/2]:[w.at-T/2,w.at+T/2,u0,u1]);yield;}
  b.fg=inner;b.hrL=L;if(L.furnish){const it=L.furnish(b,inner,e,mulberry(B.seed*8192|0),g);if(it&&typeof it.next==='function')yield*it;}yield;if(B.k!=='alyurt'&&!B.picSet&&HOMES.some(q=>q.b===B.k&&(B.k!=='tower'||q.lv===li)))yield*hpHang(b,inner,L,B,roomAt);   /* a big room's furnish can be a generator */
  for(const[x,z,rot,a,c,y0,y1,p]of b.gl){gl.at(x,0,z,rot);gl.quad([a,y0,p],[c,y0,p],[c,y1,p],[a,y1,p],0xffffff);gl.m=null;}
  L.rects.push(...b.solids,...(L.solid||[]));
  const h=HOMES.find(h=>h.b===B.k&&h.lv===(B.k==='tower'?li:0))||null;L.wall=B.wallU||{value:new THREE.Color()};if(h&&!B.wallU){L.wall.value.set(HWALLS[h.wall][1]);if(B.k!=='tower')B.wallU=L.wall;L.home=h;}
  if(B.wallU&&!L.home)L.home=B.levels[0].home;
  L.below=li>0&&B.levels[li-1].rooms;swRoom(b,B.k,li,L);
  L.mat=homeMat({ch,lamps:L.lamps,win:L.wins,wall:L.wall,amb:L.amb,lamp:L.lampC});inner.add(new THREE.Mesh(b.build(),L.mat));swReady(L,L.mat,inner,B.k,li);for(const d of b.drapes||[]){/* over a bed they stop short of the headboard */if((b.heads||[]).some(([x,z,r,w])=>d.ax==='x'?Math.abs(Math.sin(r))<.1&&Math.abs(z-d.at)<.3&&x+w+.1>d.a-.45&&x-w-.1<d.e+.45:Math.abs(Math.cos(r))<.1&&Math.abs(x-d.at)<.3&&z+w+.1>d.a-.45&&z-w-.1<d.e+.45))d.y0=Math.max(d.y0,1.21);hangDrapes(B,li,d);}for(const w of b.wash||[])plumb(B,li,w);for(const s of b.sinks||[])sinkUp(B,li,s);yield;
  if(b.sh.length){const p=[],uv=[],ix=[];b.sh.forEach(([x,z,w,d],k)=>{const y=.046+k*.0004;p.push(x-w/2,y,z+d/2,x+w/2,y,z+d/2,x+w/2,y,z-d/2,x-w/2,y,z-d/2);uv.push(0,0,1,0,1,1,0,1);const q=k*4;ix.push(q,q+1,q+2,q,q+2,q+3);});const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(ix);const m=new THREE.Mesh(G,roomShade);m.renderOrder=1;inner.add(m);}
  if(b.people.length)standing(b.people,inner,true);yield;
  if(e.k){const m=new THREE.Mesh(e.build(),blockMat);m.castShadow=m.receiveShadow=true;g.add(m);L.ext=m;}
  if(gl.k){const m=new THREE.Mesh(gl.build(),paneMat);m.renderOrder=3;g.add(m);L.glass=m;}
  /* from far off the rooms aren't drawn: dark panes by day, lit ones by night */
  if(B.k!=='tower'||li===0){const f=new GB();for(const w of L.walls)if(w.out)for(const h of w.h||[])if(h.k==='win'||h.k==='glass'||h.k==='gap')hFace(f,w.ax,w.at-w.out*.02,w.out,h.a,h.b,h.y0,h.y1,0xffffff);if(f.k){L.far=new THREE.Mesh(f.build(),hGlow);g.add(L.far);}}
  L.ok=(x,z)=>L.zones.some(z_=>x>z_[0]&&x<z_[1]&&z>z_[2]&&z<z_[3]);
  return L;}
const hGlow=new THREE.MeshBasicMaterial({color:0x26303a});
/* ---- curtains: two halves of pleated cloth that bunch up at the ends of the pole. Everybody's are kept in one number, like the doors */
/* these switches are sums, not bitwise, so there can be up to 52 of each: & and ^ stop at 32 */
const hBit=(m,i)=>Math.floor(m/2**i)%2===1,hFlip=(m,i)=>hBit(m,i)?m-2**i:m+2**i;
const DRAPES=[],DRP={n:0,mask:0},drapeShut=q=>q.nh==='dm'?dmSwOn(1,q):hBit(q.nh?NVIN.m[1]:DRP.mask,q.i),drapeFlip=q=>{if(q.nh){q.nh==='dm'?dmFlip(1,q):nvFlip(1,q.i);return;}DRP.n=Math.min(1e9,DRP.n+1);DRP.mask=hFlip(DRP.mask,q.i);};
function hangDrapes(B,li,d){const L=B.levels[li],W=(d.e-d.a)/2+.19,C=new THREE.Color(d.c),h=[];
  for(const k of[0,1]){const p=new GB(),n=Math.max(16,Math.round(W/.045)),u=k?-1:1,z=i=>.028*Math.sin(i*1.35)+.009*Math.sin(i*.53+k*2),dz=i=>.028*1.35*Math.cos(i*1.35);
    for(let i=0;i<=n;i++){const x=u*W*i/n,q=C.clone().multiplyScalar(.80+.22*(z(i)/.037+1)/2),f=.03*Math.sin(i*.9);for(const y of[d.y0,d.y1]){const s=dz(i)/(W/n),l=Math.hypot(s,1);p.v(x,y,z(i)*(y===d.y0?1.35:.8)+(y===d.y0?f*.2:0),-u*s/l,0,1/l,q);}if(i){const a=(i-1)*2;p.i.push(a,a+2,a+3,a,a+3,a+1);}}
    for(let i=0;i<=n;i+=3)p.tube([u*W*i/n,d.y1+.01,0],[u*W*i/n,d.y1+.055,0],.011,.011,5,0xb08a4a);
    const m=new THREE.Mesh(p.build(),drapeMat());m.castShadow=true;const at=d.at+d.s*.095,o=k?d.e+.17:d.a-.17;if(d.ax==='x')m.position.set(o,0,at);else{m.position.set(at,0,o);m.rotation.y=-Math.PI/2;}
    m.scale.x=.26/W;L.inner.add(m);h.push(m);}
  const c=(d.a+d.e)/2,near=L.wins.map((w,i)=>i).filter(i=>{const w=L.wins[i],along=d.ax==='x'?w[0]:w[2],off=d.ax==='x'?w[2]:w[0];return Math.abs(off-d.at)<.8&&along>d.a-.2&&along<d.e+.2;});
  DRAPES.push({i:DRAPES.length,B,lv:li,h,op:.26/W,k:0,wins:near.filter(i=>i<8).map(i=>[i,L.wins[i][3]]),L,x:d.ax==='x'?c:d.at+d.s*.1,z:d.ax==='x'?d.at+d.s*.1:c});}
let _drape=null;const drapeMat=()=>_drape||(_drape=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,side:THREE.DoubleSide}),{key:'drape',emissive:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.95,.86)*mix(.42,.34,uNight);'}));
/* sliding along, and the daylight going with them */
function moveDrapes(B,dt){for(const q of DRAPES){if(q.B!==B)continue;const t=drapeShut(q)?1:0;if(q.k===t&&q.set)continue;q.k=Math.abs(q.k-t)<.004?t:lerp(q.k,t,1-Math.exp(-dt*4.5));q.set=true;for(const m of q.h)if(q.sh)m.rotation.y=lerp(m.userData.op,m.userData.cl,q.k);else m.scale.x=lerp(q.op,1,q.k);for(const[i,w]of q.wins)q.L.mat.uniforms.uW.value[i].w=w*lerp(1,.09,q.k);}}
/* a door you can open and shut: the leaf hangs in its own little group on the hinge */
function doorLeaf(B,li,w,h){const L=B.levels[li],f=h.leaf,W=h.b-h.a-.02,H=h.y1-.02,p=new GB(),C=new THREE.Color(f.c||0xe6dfce),D=C.clone().multiplyScalar(.82),K=0xc9b26a;
  if(f.deco)f.deco(p,W,H);else if(f.glass){p.box(0,.02,-.025,.09,H,.025,C,true);p.box(W-.09,.02,-.025,W,H,.025,C,true);p.box(.09,.02,-.025,W-.09,.14,.025,C,true);p.box(.09,H-.1,-.025,W-.09,H,.025,C,true);}
  else{p.box(0,.02,-.022,W,H,.022,C,true);for(const s of[-1,1])for(const[a,c]of f.top?[[.2,.95]]:[[.2,.92],[1.1,H-.14]])for(const[q,r]of W>1.1?[[.12,W/2-.04],[W/2+.04,W-.12]]:[[.12,W-.12]])p.box(q,a,s*.022-.004,r,c,s*.022+.004,D,true);if(f.top)for(const s of[-1,1])p.box(.18,1.25,s*.022-.005,W-.18,H-.2,s*.022+.005,0x8fb0bc,true);}
  for(const s of[-1,1]){p.tube([W-.09,1.02,s*.02],[W-.09,1.02,s*.065],.012,.012,6,K);p.tube([W-.08,1.02,s*.065],[W-.20,1.02,s*.065],.011,.011,6,K,true);}
  const m=new THREE.Mesh(p.build(),hLeafMat()),hb=f.hi==='b',u=hb?h.b-.01:h.a+.01,s=f.s;m.castShadow=true;w.ax==='x'?m.position.set(u,.03,w.at):m.position.set(w.at,.03,u);
  if(f.glass){const q=new THREE.Mesh(new THREE.PlaneGeometry(W-.18,H-.24),paneMat);q.position.set(W/2,(H+.04)/2,0);m.add(q);}
  /* angles: shut lies along the wall, open stands into the room on side s */
  const cl=w.ax==='x'?(hb?Math.PI:0):(hb?Math.PI/2:-Math.PI/2),op=w.ax==='x'?(hb?Math.PI+s*Math.PI/2:-s*Math.PI/2):(s>0?0:hb?Math.PI:-Math.PI);
  m.rotation.y=cl;L.g.add(m);const c=(h.a+h.b)/2;HDRS.push({i:HDRS.length,B,lv:li,m,cl,op,ax:w.ax,a:h.a,b:h.b,at:w.at,x:w.ax==='x'?c:w.at,z:w.ax==='x'?w.at:c,n:f.n||'the door',k:f.k||''});}
/* doors hang indoors as much as out, so they glow a little with the light of the room */
let _hLeaf=null;function hLeafMat(){return _hLeaf||(_hLeaf=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x0c0c0c}),{key:'hleaf',emissive:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.95,.86)*mix(.42,.34,uNight);'}));}
const doorShut=d=>d.nh==='dm'?!dmSwOn(0,d):!hBit(d.nh?NVIN.m[0]:HM.mask,d.i);   /* nh: in Varnholt, see nvtown.js */

/* ---- the plans ---- */
const hWin=(a,b,y0,y1,o)=>({a,b,y0,y1,k:'win',bar:true,...o}),hDoor=(a,b,leaf,o)=>({a,b,y0:0,y1:2.05,k:'door',leaf,...o}),hGap=(a,b,y1)=>({a,b,y0:0,y1:y1||2.1,k:'gap'});
/* a mug, a plate, that sort of thing on a table */
const hSet=(g,x,y,z)=>{foodAt(g,'mug',x-.25,y,z+.1,.12);foodAt(g,'plate',x+.15,y,z,.26);foodAt(g,'cookie-chocolate',x+.15,y+.015,z,.16);};
const HPLANS={...NVPLANS,
  /* two rooms and a bathroom under a thick old roof */
  selkie(){const W=[11,0],BD=[4,0xe2ddcf],T=[8,0xdfe9e8];return{seed:.31,wallC:0xe9e6dc,wallS:8,levels:[{y:.12,ch:2.5,trim:0xd8cdb4,amb:0x6e5f4c,lampC:0xffd6a0,
    rooms:[{x0:-2.76,x1:2,z0:-3.8,z1:2.4,floor:[1,0x8a6242],wall:BD,ceil:0xd9c9a8},{x0:-7,x1:-2.76,z0:-1.06,z1:2.4,floor:[1,0x8a6242],wall:W,ceil:0xe9dfca},{x0:-7,x1:-2.76,z0:-3.8,z1:-1.06,floor:[2,0x9fb0b0],wall:T}],
    walls:[{ax:'x',at:2.6-.2,t:.4,a:-7,b:2,ea:.4,eb:.4,out:1,y0:-1,h:[hDoor(.55,1.5,{hi:'b',s:-1,c:0x2f7f8a,n:'the front door',k:'front',top:1}),hWin(-2.2,-.2,.75,2.1,{n:2}),hWin(-6.0,-3.9,.75,2.1,{n:2})]},{ax:'x',at:-4,t:.4,a:-7,b:2,ea:.4,eb:.4,out:-1,y0:-1,h:[hWin(-1.4,.2,1.12,2.05),hWin(-5.3,-4.6,1.35,2.05)]},
      {ax:'z',at:-7.2,t:.4,a:-3.8,b:2.4,out:-1,y0:-1,h:[hWin(.1,1.3,.85,2.05)]},{ax:'z',at:2.2,t:.4,a:-3.8,b:2.4,out:1,y0:-1,h:[hWin(-2.2,-1.2,.95,2.05)]},
      {ax:'z',at:-2.76,a:-3.8,b:2.4,h:[hDoor(.55,1.4,{hi:'b',s:-1,c:0xcfc3a6,n:'the bedroom door'}),hDoor(-2.6,-1.75,{hi:'a',s:-1,c:0xcfc3a6,n:'the bathroom door'})]},{ax:'x',at:-1.06,a:-7,b:-2.76}],
    zones:[[-7,2,-4,2.6]],lamps:[[-.4,1.95,-2.6,1],[.2,1.9,.9,1.1],[-1.9,.9,-.6,.8],[-5.9,1,1.4,.9],[-3.9,1,1.4,.7],[-4.9,2.1,-2.6,1]],
    spots:[{k:'bed',x:-5.8,z:.6,r:1.75},{k:'kettle',x:-.95,z:-3.3,r:1.35},{k:'keys',x:1.85,z:-.3,r:1.1},{k:'wardrobe',x:-3.3,z:2.1,r:1.1}],start:[-4.1,.25,-Math.PI/2],
    furnish(b,g,e,r){HF.kitchen(b,-.65,-3.8,0,1.55,{c:0x4f7d84,sink:-.1,hob:.95,kettle:-1.0,up:false,gap:[-.86,.95],tile:0xe9e2cc,fr:1,frc:0x9fc4c0});
      HF.stove(b,-2.7,-.35,Math.PI/2,2.5);HF.sofa(b,-1.2,2.38,Math.PI,0x2f5f7a,.85);HF.rug(b,-1.9,.5,-.8,1.4,0x9a3f34,0xd9c9a0);HF.low(b,-.9,.35,.36);HF.table(b,1.35,-1.65,.5,.42,0x9a7048,[[-.05,.72,0]]);hSet(g,1.35,.80,-1.65);HF.pegs(b,2,-.3,-Math.PI/2,0xe0b030);
      HF.bed(b,-6.96,.55,Math.PI/2,0x2f6a72,{sides:[-1,1],w:.72,wood:0x9a7a52});HF.wardrobe(b,-3.55,2.38,Math.PI,0x8a6a48,.5);HF.rug(b,-4.8,-3.4,-.6,1.4,0xd9d2bd,0x3f7686);
      HF.bath(b,-5.0,-3.78,0,true);HF.basin(b,-6.98,-1.9,Math.PI/2,0x3f7686);HF.loo(b,-6.5,-1.08,Math.PI);
      HF.lamp(b,-.4,-2.4,1.8,2.5,0x3f7686);HF.lamp(b,.2,.7,1.85,2.5,0xc48a35);HF.lamp(b,-4.9,-2.2,1.85,2.5,0xe9e6dc);
      HF.curtain(b,'x',2.38,-2.2,-.2,.62,2.2,-1,0x9a3f34);HF.curtain(b,'x',2.38,-6.0,-3.9,.62,2.2,-1,0x3f7686);HF.curtain(b,'z',-6.98,.1,1.3,.72,2.15,1,0x3f7686);
      /* things the tide brought: a float, a rope of buoys, a driftwood shelf */
      b.st(7);b.box(-2.70,1.35,1.55,-2.46,1.40,2.35,0xb8a88a,true);b.st(0);b.ball(-2.56,1.50,1.7,.10,0x4f8a72);b.ball(-2.56,1.49,1.92,.09,0xd86a3a);b.tube([-2.58,1.4,2.18],[-2.58,1.62,2.18],.05,.03,9,0xf0ece2,true);for(let k=0;k<5;k++)b.ball(1.93,2.0-Math.sin(k*.78)*.16,.55+k*.3,.075,[0xc4402f,0xf0ece2,0xe8b23a,0x2f6a9a,0xc4402f][k]);b.plant(1.7,1.0,.7,r);b.solids.push([1.5,1.9,.8,1.2]);}}],
    outside(p,B){gable(p,-7.4,-4.2,2.4,2.6,2.62,2.3,new THREE.Color(0x5f5a50),new THREE.Color(0xe9e6dc),.31,8,.4);chimney(p,-2.7,-.55,4.0,1.5,new THREE.Color(0xd8d2c4));p.box(1.0-.75,-.5,2.6,1.9,.12,3.3,0x8a867a);
      /* lobster pots, a bench */
      HX.bench(p,-1.2,2.75);HX.pots(p,-6.6,3.1);HX.lantern(p,1.85,1.9,2.62);HX.shed(p,3.3,7.6,-6.5,-2.2,0x6f8f94,0x4d5058);
      /* the drive comes in from the side; nothing between the windows and the water but grass */
      HX.yard=[[3.3,B.side+.3,-2.2,3.4]];HX.sale=[B.side-3.2,4.1,-Math.PI*.42];HX.plate=[.12,1.62,2.62];HX.steps=[.45,1.6,3.3,4.6];HX.bench(p,-1.2,6.4);}};},
  /* the end of a brick terrace: front room, kitchen behind, stairs up the party wall */
  brannock(){const W=[11,0],BR=[7,0x9a5a44];return{seed:.13,wallC:0x97543e,wallS:7,stairs:{x0:1.82,x1:2.72,z0:2.55,z1:-.85,ya:.12,yb:3.02},levels:[{y:.12,ch:2.6,
    rooms:[{x0:-2.7,x1:2.75,z0:.06,z1:4.2,floor:[1,0x7a5236],wall:W},{x0:-2.7,x1:2.75,z0:-4.4,z1:.06,floor:[2,0xb8a890],wall:[5,0xe6dcc0],dado:[4,0x6f8466]}],
    walls:[{ax:'x',at:4.35,a:-2.7,b:2.7,ea:.2,eb:.2,out:1,y0:-1,top:2.9,h:[hDoor(-2.15,-1.2,{hi:'a',s:-1,c:0xa8342a,n:'the front door',k:'front',top:1}),hWin(-.35,1.35,.7,2.15,{n:3})]},{ax:'x',at:-4.55,a:-2.7,b:2.7,ea:.2,eb:.2,out:-1,y0:-1,top:2.9,h:[hWin(-1.5,.3,1.08,2.15)]},
      {ax:'z',at:2.85,a:-4.4,b:4.2,out:1,y0:-1,top:2.9,h:[hWin(3.0,3.75,1.0,2.1),hWin(-3.3,-2.2,1.05,2.1)]},{ax:'z',at:-2.76,t:.12,a:-4.4,b:4.2},
      {ax:'x',at:.06,a:-2.7,b:1.70,h:[hGap(-2.2,-1.2)]},{ax:'z',at:1.75,t:.1,a:-.85,b:2.2,fin:[4,0xd8ccb0],ghost:1},{ax:'x',at:-.95,t:.1,a:1.7,b:2.75,fin:[4,0xd8ccb0]}],
    solid:[[1.70,1.80,-1,2.2],[1.7,2.75,-1,-.9]],zones:[[-2.7,2.7,-4.7,4.5]],lamps:[[-.5,2.0,2.2,1.15],[-2.2,1.2,3.6,.7],[-.4,1.9,-2.2,1.15],[1.4,1.9,-3.6,.8],[2.3,2.4,1.2,.5]],
    spots:[{k:'kettle',x:-.95,z:-3.9,r:1.4},{k:'keys',x:-2.55,z:2.35,r:1.1}],
    furnish(b,g,e,r){HF.sofa(b,.35,.16,0,0x7a3a44,.95);HF.tv(b,.5,4.18,Math.PI,.62);HF.rug(b,-.9,1.4,1.2,3.3,0x2f5a4a,0xc9b27a);HF.low(b,.35,1.85,.36);HF.shelf(b,-2.68,.95,Math.PI/2,.5,1.9,r);HF.pegs(b,-2.70,2.35,Math.PI/2,0x24344a);
      HF.rug(b,-1.3,.7,-3.62,-2.92,0x5f7a5a,0xe0d6bc);HF.kitchen(b,-.65,-4.4,0,1.5,{c:0x5f7a5a,sink:.05,hob:1.05,kettle:-.95,gap:[-.92,1.02],tile:0xf0ead8,fr:1});HF.table(b,-2.12,-1.9,.5,.62,0x9a6a42,[[.78,0,Math.PI/2],[0,-.92,Math.PI]]);hSet(g,-2.12,.80,-1.85);
      HF.lamp(b,-.3,2.1,1.95,2.6,0xb03a2a);HF.lamp(b,-1.6,-1.6,1.75,2.6,0x5f7a5a);HF.floorlamp(b,1.35,.45);HF.curtain(b,'x',4.18,-.35,1.35,.97,2.25,-1,0xb5762c);
      HF.pic(b,g,racePic(0),.9,.35,1.7,.13,0);HF.pic(b,g,2,.8,-2.695,1.7,-2.9,Math.PI/2);HF.helmet(b,.95,.52,3.96,0xe8812a);b.plant(1.45,3.85,.8,r);
      hStair(b,g,2.6);}},
   {y:3.02,ch:2.45,
    rooms:[{x0:-2.7,x1:1.65,z0:-2.24,z1:4.2,floor:[3,0x8a7f6e],wall:W},{x0:1.65,x1:2.75,z0:-.85,z1:4.2,floor:[3,0x8a7f6e],wall:W},{x0:.9,x1:2.75,z0:-2.24,z1:-.85,floor:[3,0x8a7f6e],wall:W},{x0:-2.7,x1:2.75,z0:-4.4,z1:-2.36,floor:[2,0xa8b8b8],wall:[5,0xe9eeea],dado:[8,0x7fa8a8]}],
    walls:[{ax:'x',at:4.35,a:-2.7,b:2.7,ea:.2,eb:.2,out:1,top:2.62,h:[hWin(-1.95,-.85,.75,1.95),hWin(.4,1.5,.75,1.95)]},{ax:'x',at:-4.55,a:-2.7,b:2.7,ea:.2,eb:.2,out:-1,top:2.62,h:[hWin(-1.4,-.5,1.05,1.95)]},{ax:'z',at:2.85,a:-4.4,b:4.2,out:1,top:2.62,h:[hWin(-2.0,-1.3,.9,1.95)]},{ax:'z',at:-2.76,t:.12,a:-4.4,b:4.2},
      {ax:'x',at:-2.3,a:-2.7,b:2.75,h:[hDoor(1.15,1.95,{hi:'a',s:-1,c:0xe6dfce,n:'the bathroom door'})]},{ax:'z',at:.9,a:-2.3,b:-.79,h:[hDoor(-2.0,-1.15,{hi:'a',s:-1,c:0xe6dfce,n:'the bedroom door'})]},{ax:'x',at:-.79,a:.9,b:1.75},{ax:'z',at:1.75,a:-.79,b:2.61},{ax:'x',at:2.61,a:1.75,b:2.75}],
    zones:[[-2.7,2.7,-4.4,4.2]],lamps:[[-.6,1.9,1.4,1.1],[-2.3,.9,2.9,.7],[-2.3,.9,.6,.7],[1.9,2.1,-1.6,.8],[-.6,2.1,-3.4,1.1],[2.3,2.0,1.6,.6]],
    spots:[{k:'bed',x:-1.65,z:1.75,r:1.8},{k:'wardrobe',x:.95,z:1.1,r:1.2}],start:[.55,.0,-.25],
    furnish(b,g,e,r){HF.bed(b,-2.68,1.75,Math.PI/2,0x9a4a3a,{w:.76});HF.wardrobe(b,1.68,1.2,-Math.PI/2,0x7a5236,.6);HF.rug(b,-1,1.1,-.4,3.2,0xc9b89a,0x7a3a44);HF.table(b,.9,3.75,.6,.32,0x8a5f3a,[[0,-.62,Math.PI]]);HF.helmet(b,1.2,.77,3.8,0x2f6a9a);HF.lamp(b,-.5,1.2,1.95,2.45,0xe6dfce);HF.pic(b,g,1,.95,-2.695,1.7,1.75,Math.PI/2);HF.curtain(b,'x',4.18,-1.95,-.85,.55,2.05,-1,0x9a4a3a);HF.curtain(b,'x',4.18,.4,1.5,.80,2.05,-1,0x9a4a3a);
      HF.bath(b,-2.68,-3.36,Math.PI/2);HF.basin(b,.35,-4.38,0,0x7fa8a8);HF.loo(b,1.5,-4.38,0);HF.lamp(b,-.4,-3.3,1.95,2.45,0xb8bcc2);b.plant(2.35,-3.95,.7,r);HF.pic(b,g,racePic(3),.55,2.4,1.55,-2.225,0);}}],
    outside(p){const R=new THREE.Color(0x5a5a60),BR=new THREE.Color(0x97543e),B2=new THREE.Color(0x8a4a3a);gable(p,-8.8,-4.7,3,4.5,5.62,2.6,R,BR,.13,7,.25);boxB(p,-8.8,-4.7,-2.72,4.5,-1,6.62,B2,1,1.4,7,.57);chimney(p,-2.8,-1.2,7.2,1.6,B2);chimney(p,2.3,0,6.6,1.6,BR);
      p.box(-2.7,2.6,4.5,-.7,2.72,5.2,0xe6e3da,true);for(const x of[-2.62,-.78])p.box(x-.05,2.2,4.5,x+.05,2.6,5.0,0xe6e3da);p.box(-2.4,-.5,4.5,-.95,.12,5.1,0xa8a398);for(const[a,c]of[[-.5,1.5]]){p.box(a,.50,4.5,c,.62,4.62,0xd8d2c4,true);p.box(a,2.2,4.5,c,2.4,4.56,0xd8d2c4,true);}
      HX.lantern(p,-.95,2.0,4.52);HX.wall(p,-8.8,3.1,6.75,.75,0x8a4a3a,[-2.5,-.8]);HX.tubs(p,2.3,4.95,3);HX.shed(p,3.6,7.9,-6.6,-2.6,0x7a4a3a,0x4d5058);}};},
  /* whitewash and blue paint on the harbour road; the drive is on the other side from the rest */
  kestrel(){const W=[11,0],BD=[4,0xe6e9e6],T=[8,0xe4eef0];return{seed:.77,wallC:0xf0eee6,wallS:8,flip:1,levels:[{y:.12,ch:2.75,amb:0x68665e,lampC:0xffe0b4,trim:0xf2f0e8,
    rooms:[{x0:-2.2,x1:3.2,z0:-4.2,z1:3.2,floor:[1,0xb8a684],wall:BD,dado:[4,0x3a5f7e]},{x0:3.2,x1:7.4,z0:-.2,z1:3.2,floor:[1,0xb8a684],wall:W},{x0:3.2,x1:7.4,z0:-4.2,z1:-.2,floor:[2,0x5f7f92],wall:T}],
    walls:[{ax:'x',at:3.4,t:.4,a:-2.2,b:7.4,ea:.4,eb:.4,out:1,y0:-1,h:[hDoor(-1.75,-.8,{hi:'a',s:-1,c:0x1f5f9a,n:'the front door',k:'front',top:1}),hWin(.1,2.3,.75,2.25),hWin(4.6,6.0,.85,2.2)]},{ax:'x',at:-4.4,t:.4,a:-2.2,b:7.4,ea:.4,eb:.4,out:-1,y0:-1,h:[hWin(.4,2.2,1.1,2.2),hWin(5.0,5.7,1.4,2.2)]},
      {ax:'z',at:-2.4,t:.4,a:-4.2,b:3.2,out:-1,y0:-1,h:[hWin(-2.6,-.6,.85,2.25)]},{ax:'z',at:7.6,t:.4,a:-4.2,b:3.2,out:1,y0:-1,h:[hWin(.6,2.0,.85,2.2)]},
      {ax:'z',at:3.2,a:-4.2,b:3.2,h:[hDoor(.15,1.0,{hi:'a',s:1,c:0x3a5f7e,n:'the bedroom door'}),hDoor(-1.6,-.75,{hi:'b',s:1,c:0x3a5f7e,n:'the bathroom door'})]},{ax:'x',at:-.2,a:3.2,b:7.4}],
    zones:[[-2.2,7.4,-4.6,3.6]],lamps:[[.6,2.0,-2.4,1.1],[.9,2.0,1.2,1.1],[-1.7,1.5,.1,.7],[6.9,1,.55,.8],[6.9,1,2.5,.8],[5.2,2.2,-2.2,1.1]],
    spots:[{k:'bed',x:6.2,z:1.5,r:1.85},{k:'kettle',x:.45,z:-3.7,r:1.4},{k:'keys',x:-2.0,z:1.65,r:1.1},{k:'wardrobe',x:4.2,z:2.8,r:1.1}],start:[4.4,1.4,Math.PI/2],
    furnish(b,g,e,r){HF.kitchen(b,1.1,-4.2,0,1.65,{c:0xe9ece8,sink:.15,hob:1.05,kettle:-.7,up:false,gap:[-.80,1.2],tile:0x7fb0c4,top:0xc9b48a,fr:-1,frc:0x3a5f7e});HF.table(b,-1.45,-1.6,.42,.8,0xc9b48a,[[.72,-.35,Math.PI/2],[.72,.4,Math.PI/2]]);hSet(g,-1.45,.80,-1.75);
      HF.stove(b,3.12,-3.0,-Math.PI/2,2.75);HF.sofa(b,1.2,3.18,Math.PI,0xe0d8c4,.95);HF.sofa(b,2.95,1.9,-Math.PI/2,0x3a5f7e,.52);HF.rug(b,-.1,2.2,-.4,2.1,0x2c4a68,0xe6e2d4);HF.low(b,1.1,1.1,.4,0xb8a684);HF.pegs(b,-2.2,1.65,Math.PI/2,0xe0b030);
      HF.bed(b,7.38,1.5,-Math.PI/2,0x3a6a94,{w:.8,wood:0xcfc3a6});HF.wardrobe(b,4.15,3.18,Math.PI,0xcfc3a6,.5);HF.rug(b,3.9,5.0,.4,2.4,0xe6e2d4,0x3a5f7e);
      HF.bath(b,7.38,-2.6,-Math.PI/2);HF.rug(b,5.5,6.4,-3.2,-1.9,0xe6e2d4,0x3a5f7e);b.plant(6.95,-.62,.9,mulberry(5));b.solids.push([6.75,7.15,-.82,-.42]);HF.basin(b,4.1,-4.18,0,0x3a5f7e);HF.loo(b,5.35,-4.18,0);HF.lamp(b,.6,-2.2,2.0,2.75,0x1f5f9a);HF.lamp(b,.9,1.1,2.0,2.75,0x1f5f9a);HF.lamp(b,5.2,-2.2,2.1,2.75,0xe6e2d4);
      HF.curtain(b,'x',3.18,.1,2.3,.6,2.35,-1,0x3a5f7e);HF.curtain(b,'x',3.18,4.6,6.0,.7,2.3,-1,0xe6e2d4);HF.curtain(b,'z',-2.18,-2.6,-.6,.7,2.35,1,0x3a5f7e);
      /* an old net with floats across the beams, a ship's wheel, a life ring */
      b.st(7);for(const x of[-1.2,.6,2.4])b.box(x-.07,2.58,-4.2,x+.07,2.75,3.2,0x8a7350,true);b.st(0);for(let k=0;k<9;k++){const u=k/8,z=-1.6+u*3.2;b.tube([-1.2,2.56,z],[-.3,2.36-.10*Math.sin(u*3.1),z],.007,.007,4,0x6a7a62);b.tube([-.3,2.36-.10*Math.sin(u*3.1),z],[.6,2.56,z],.007,.007,4,0x6a7a62);}for(let k=0;k<6;k++){const u=(k+.5)/6;b.tube([-1.2+u*1.8,2.56-.2*Math.sin(u*3.14),-1.6],[-1.2+u*1.8,2.56-.2*Math.sin(u*3.14),1.6],.007,.007,4,0x6a7a62);}for(const[x,z,c]of[[-.3,-.9,0xd86a3a],[-.1,.3,0xf0ece2],[-.6,1.1,0x4f8a72]])b.ball(x,2.27,z,.085,c);
      b.st(0);{const G=new THREE.TorusGeometry(.26,.055,10,26),M=new THREE.Matrix4().makeRotationY(-Math.PI/2).setPosition(3.09,1.75,-3.45);b.geo(G,(C,x,y,z)=>C.set(Math.abs(Math.atan2(y-1.75,z+3.45)*4/Math.PI%2)<.5?0xc4402f:0xf0ece2),M);}
      b.plant(2.9,-.3,.9,r);b.solids.push([2.7,3.1,-.5,-.1]);}}],
    outside(p){gable(p,-2.6,-4.6,7.8,3.6,2.95,3.0,new THREE.Color(0x4d5560),new THREE.Color(0xf0eee6),.77,8,.35);chimney(p,3.0,-2.6,4.9,1.6,new THREE.Color(0xe6e2d6));p.box(-2.0,-.5,3.6,-.5,.12,4.3,0x9a968a);
      /* a little dormer looking at the boats, shutters, floats on the wall */
      p.box(.3,3.5,1.7,2.1,4.75,3.3,0xf0eee6);p.box(.55,3.75,3.28,1.85,4.6,3.34,0x2a3440);p.box(1.16,3.75,3.33,1.24,4.6,3.36,0xf2f0e8);p.box(.55,4.14,3.33,1.85,4.2,3.36,0xf2f0e8);p.box(.15,4.75,1.4,2.25,4.9,3.5,0x4d5560,true);
      for(const[a,c]of[[.1,2.3],[4.6,6.0]])for(const[x0,x1]of[[a-.52,a-.08],[c+.08,c+.52]])p.box(x0,.75,3.6,x1,2.28,3.66,0x1f5f9a);HX.lantern(p,-.45,2.05,3.62);HX.pots(p,6.9,4.0);HX.bench(p,3.4,3.75);for(let k=0;k<4;k++)p.geo(new THREE.SphereGeometry(.13,10,8),C=>C.set([0xd86a3a,0xf0ece2,0xe8b23a,0x2f6a9a][k]),new THREE.Matrix4().setPosition(-2.68,1.9-.25*k,2.6-.15*(k%2)));
      HX.wall(p,-6.7,3,8.9,.8,0xe6e2d6,[-1.9,-.6],-1);HX.shed(p,-7.9,-3.7,-6.5,-2.4,0x1f5f9a,0x4d5560);}};},
  /* an old farmhouse: kitchen the length of the house, parlour with a fire, two good rooms upstairs */
  farm(){const W=[11,0],PL=[5,0xe9e0c8],ST=[10,0xa89e8a];return{seed:.45,wallC:0xb0a68f,wallS:8,stairs:{x0:-2.28,x1:-1.33,z0:2.0,z1:-1.35,ya:.12,yb:3.12},levels:[{y:.12,ch:2.7,trim:0xcfc3a6,amb:0x6c5e4a,lampC:0xffd6a0,
    rooms:[{x0:-2.45,x1:3.4,z0:-4.4,z1:3.4,floor:[2,0xa88f70],wall:PL,ceil:0xe6dcc4},{x0:-8.4,x1:-2.45,z0:-4.4,z1:3.4,floor:[1,0x6b4a33],wall:W,dado:[4,0x5a4632],ceil:0xe6dcc4}],
    walls:[{ax:'x',at:3.6,t:.4,a:-8.4,b:3.4,ea:.4,eb:.4,out:1,y0:-1,top:3,h:[hDoor(.1,1.1,{hi:'b',s:-1,c:0x3c5f3f,n:'the front door',k:'front',top:1}),hWin(1.7,2.9,.85,2.1),hWin(-1.2,-.45,.95,2.0),hWin(-7.4,-6.0,.8,2.1),hWin(-4.9,-3.5,.8,2.1)]},{ax:'x',at:-4.6,t:.4,a:-8.4,b:3.4,ea:.4,eb:.4,out:-1,y0:-1,top:3,h:[hWin(-.6,1.0,1.1,2.1),hWin(-6.4,-5.0,.85,2.1)]},
      {ax:'z',at:-8.6,t:.4,a:-4.4,b:3.4,out:-1,y0:-1,top:3},{ax:'z',at:3.6,t:.4,a:-4.4,b:3.4,out:1,y0:-1,top:3,h:[hWin(-.6,.8,.9,2.1)]},
      {ax:'z',at:-2.45,t:.2,a:-4.4,b:3.4,h:[hDoor(-3.7,-2.8,{hi:'a',s:-1,c:0x7a5a3a,n:'the parlour door'})]},{ax:'z',at:-1.26,t:.1,a:-1.35,b:1.65,fin:[4,0x9a7a52],ghost:1},{ax:'x',at:-1.45,t:.1,a:-2.35,b:-1.21,fin:[4,0x9a7a52]}],
    solid:[[-1.31,-1.21,-1.5,1.65],[-2.35,-1.21,-1.5,-1.4]],zones:[[-8.4,3.4,-4.8,3.8]],lamps:[[1,2.0,-2.6,1.1],[1.2,2.0,1.0,1.15],[-.6,1.8,2.9,.6],[-5.5,2.1,1.6,1.1],[-7.6,.8,-.6,1.1],[-4.0,1.5,-3.6,.8],[2.9,1.4,-3.9,.6]],
    spots:[{k:'kettle',x:-.75,z:-3.9,r:1.4},{k:'keys',x:3.1,z:1.9,r:1.1}],
    furnish(b,g,e,r){HF.kitchen(b,.1,-4.4,0,1.5,{c:0xcfc6a8,sink:.15,kettle:-.85,up:false,gap:[-.80,1.0],tile:0xe6dcc0,top:0x7a4c2c,fr:-1,frc:0xcfd8c8});HF.hearth(b,3.4,-2.9,-Math.PI/2,2.7,true);HF.table(b,1.0,.35,.5,1.15,0x8a5f3a,[[-.78,-.6,-Math.PI/2],[-.78,.5,-Math.PI/2],[.78,-.6,Math.PI/2],[.78,.5,Math.PI/2],[0,-1.5,Math.PI]]);hSet(g,1.0,.80,-.4);foodAt(g,'pie',1.0,.78,.5,.3);HF.pegs(b,3.4,1.9,-Math.PI/2,0x3c4a2c);
      HF.lamp(b,1.0,-.2,1.75,2.7,0x3c5f3f);HF.lamp(b,1.0,-2.6,1.95,2.7,0x3c5f3f);b.st(7);for(const x of[-.2,1.6])b.box(x-.09,2.52,-4.4,x+.09,2.7,3.4,0x5a4028,true);b.st(0);for(let k=0;k<7;k++)b.tube([-.2,2.52,-1.9+k*.28],[-.2,2.22,-1.9+k*.28],.03,.075,7,[0x7a8a4a,0x9a7a9a,0xb8a04a][k%3]);
      b.st(7);b.box(1.6,.0,2.9,2.9,.42,3.38,0x7a5a3a);b.st(3);b.box(1.6,.42,2.9,2.9,.5,3.38,0x8a3b32,true);b.solids.push([1.6,2.9,2.88,3.4]);
      HF.hearth(b,-8.4,-.6,Math.PI/2,2.7);HF.rug(b,-7.2,-4.2,-1.9,.9,0x6a2c38,0xc9a96a);HF.sofa(b,-5.4,1.7,Math.PI,0x5a6a44,1.05);HF.sofa(b,-5.6,-2.5,0,0x8a5a3a,.55);HF.low(b,-5.5,-.4,.42,0x5a3822);HF.tv(b,-8.38,2.5,Math.PI/2,.55,0x5a4028);HF.shelf(b,-3.6,-4.38,0,.7,2.1,r);HF.lamp(b,-5.5,.6,2.0,2.7,0xc48a35);HF.floorlamp(b,-7.5,-3.8);
      HF.pic(b,g,1,1.1,-7.88,2.05,-.6,Math.PI/2);HF.curtain(b,'x',3.38,-7.4,-6.0,.6,2.2,-1,0x7a3a2c);HF.curtain(b,'x',3.38,-4.9,-3.5,.6,2.2,-1,0x7a3a2c);HF.curtain(b,'x',-4.38,-6.4,-5.0,.6,2.2,1,0x7a3a2c);b.plant(-8.0,-3.9,1.0,r);b.solids.push([-8.2,-7.8,-4.1,-3.7]);hStair(b,g,2.7);}},
   {y:3.12,ch:2.5,trim:0xcfc3a6,amb:0x6c5e4a,lampC:0xffd6a0,
    rooms:[{x0:-8.4,x1:-2.45,z0:-4.4,z1:3.4,floor:[1,0x7a5a3a],wall:W,ceil:0xe9dfca},{x0:-2.45,x1:.6,z0:-4.4,z1:-1.35,floor:[1,0x7a5a3a],wall:PL,ceil:0xe9dfca},{x0:-2.45,x1:-1.2,z0:-1.35,z1:3.4,floor:[1,0x7a5a3a],wall:PL,ceil:0xe9dfca},{x0:.6,x1:3.4,z0:-4.4,z1:-1.2,floor:[2,0xb0a48c],wall:[5,0xe6ebe2],dado:[8,0x8aa88a]},{x0:-1.2,x1:3.4,z0:-1.2,z1:3.4,floor:[1,0x7a5a3a],wall:PL,ceil:0xe9dfca}],
    walls:[{ax:'x',at:3.6,t:.4,a:-8.4,b:3.4,ea:.4,eb:.4,out:1,top:2.68,h:[hWin(-7.4,-6.1,.7,1.95),hWin(-4.8,-3.5,.7,1.95),hWin(.5,1.8,.7,1.95)]},{ax:'x',at:-4.6,t:.4,a:-8.4,b:3.4,ea:.4,eb:.4,out:-1,top:2.68,h:[hWin(-1.4,-.4,.9,1.95),hWin(1.6,2.4,1.1,1.95),hWin(-6.4,-5.1,.8,1.95)]},{ax:'z',at:-8.6,t:.4,a:-4.4,b:3.4,out:-1,top:2.68},{ax:'z',at:3.6,t:.4,a:-4.4,b:3.4,out:1,top:2.68,h:[hWin(.6,1.8,.8,1.95)]},
      {ax:'z',at:-2.45,t:.2,a:-4.4,b:3.4,h:[hDoor(-3.0,-2.1,{hi:'a',s:-1,c:0x7a5a3a,n:'the bedroom door'})]},{ax:'z',at:.6,a:-4.4,b:-1.2,h:[hDoor(-2.6,-1.75,{hi:'b',s:1,c:0x7a5a3a,n:'the bathroom door'})]},{ax:'x',at:-1.2,a:-1.2,b:3.4,h:[hDoor(-.75,.1,{hi:'a',s:1,c:0x7a5a3a,n:'the study door'})]},{ax:'z',at:-1.2,a:-1.2,b:2.1},{ax:'x',at:2.1,a:-2.35,b:-1.2}],
    zones:[[-8.4,3.4,-4.4,3.4]],lamps:[[-5.5,2.0,-.4,1.1],[-7.9,.9,-1.9,.8],[-7.9,.9,.9,.8],[-1.0,2.1,-2.9,.9],[2.0,2.1,-2.8,1.0],[1.2,2.0,1.2,1.1],[-1.8,2.1,.4,.5]],
    spots:[{k:'bed',x:-7.3,z:-.5,r:1.9},{k:'wardrobe',x:-3.0,z:.9,r:1.2}],start:[-5.6,-.5,-Math.PI/2],
    furnish(b,g,e,r){HF.bed(b,-8.38,-.5,Math.PI/2,0x4d6b3a,{w:.92,wood:0x5a3822});HF.wardrobe(b,-2.56,.9,-Math.PI/2,0x5a3822,.75);HF.rug(b,-6.1,-3.6,-2.2,1.6,0x6a5a3a,0xcbb98f);HF.sofa(b,-6.7,3.3,Math.PI,0xa86a4a,.5);HF.table(b,-4.15,3.0,.55,.34,0x6a4529,[[0,-.6,Math.PI]]);HF.lamp(b,-5.5,-.4,1.95,2.5,0xe6dcc0);HF.pic(b,g,0,1.0,-8.39,1.75,-.5,Math.PI/2);b.st(7);for(const x of[-7,-5.4,-3.8])b.box(x-.09,2.36,-4.4,x+.09,2.5,3.4,0x5a4028,true);
      HF.curtain(b,'x',3.38,-7.4,-6.1,.5,2.05,-1,0x4d6b3a);HF.curtain(b,'x',3.38,-4.8,-3.5,.5,2.05,-1,0x4d6b3a);HF.shelf(b,-.9,-4.38,0,.4,.75,r);
      HF.rug(b,-1.7,.1,-3.7,-2.2,0x6a2c38,0xc9a96a);HF.bath(b,3.38,-2.9,-Math.PI/2,true);HF.basin(b,1.2,-4.38,0,0x5a7a5a);HF.loo(b,1.95,-1.27,Math.PI);HF.lamp(b,2.0,-2.8,1.95,2.5,0xb8bcc2);
      HF.table(b,2.95,1.2,.4,.8,0x6a4529,[[-.7,0,-Math.PI/2]]);HF.shelf(b,-.2,3.38,Math.PI,.55,2.0,r);HF.sofa(b,1.5,-1.12,0,0x3a5a54,.8);HF.rug(b,.2,2.4,.2,2.2,0x2f4a44,0xc9a96a);HF.lamp(b,1.2,1.2,1.95,2.5,0x3c5f3f);HF.helmet(b,2.95,.77,.7,0xd8b45a);HF.pic(b,g,racePic(1),.9,1.5,1.7,-1.13,0);}}],
    outside(p,B){gable(p,-8.8,-4.8,3.8,3.8,5.76,3.0,new THREE.Color(0x5a5650),new THREE.Color(0xb0a68f),.45,8,.35);chimney(p,-8.1,-.6,7.4,1.9,new THREE.Color(0xa09680));chimney(p,3.1,-2.9,6.4,2.4,new THREE.Color(0xa09680));
      p.box(-.35,2.35,3.8,1.55,2.5,5.0,0x5a5650,true);for(const x of[-.25,1.45])p.box(x-.07,0,4.75,x+.07,2.35,4.9,0x6a5236);p.box(-.2,-.5,3.8,1.4,.12,4.9,0x8a867a);HX.lantern(p,1.4,2.0,3.82);HX.bench(p,-2.6,3.95);HX.tubs(p,-1.0,4.3,3);HX.wall(p,-8.9,4.4,6.8,.9,0x9a917e,[-.1,1.3]);HX.shed(p,4.5,8.8,-6.6,-1.9,0x6a4a34,0x5a5650,1);HX.yard=[[4.5,8.8,-1.9,B.edge+.2],[8.8,23.5,-2.4,6.4]];farmYard(p);
      /* corner stones and lintels */
      for(const x of[-8.8,3.8])for(let k=0;k<12;k++)p.box(x-.03-(x<0?0:.35),-.1+k*.48,3.6,x+.03+(x<0?.35:0),.14+k*.48,3.84,k%2?0xc4baa2:0xd0c6ae);}};}
};
/* treads, a string and a handrail for the stairs in B.stairs; called from the level they start on */
function hStair(b,g,ch){const S=HPLANS._s,n=14,w=S.x1-S.x0,rise=S.yb-S.ya;for(let i=0;i<n;i++){const z0=lerp(S.z0,S.z1,i/n),z1=lerp(S.z0,S.z1,(i+1)/n),y=rise*(i+1)/n;b.st(7);b.box(S.x0,y-.04,z1,S.x1,y,z0+.03,0x8a6242,true);b.st(0);b.box(S.x0,y-rise/n,z0-.01,S.x1,y-.04,z0+.0,0xe6dfce,true);b.st(3);b.box(S.x0+.16,y,z1,S.x1-.16,y+.012,z0+.035,0x8a3b32,true);}
  b.st(7);const x=S.rail;b.tube([x,.0,S.z0+.02],[x,1.12,S.z0+.02],.045,.045,8,0x6a4529,true);b.tube([x,1.0,S.z0],[x,rise+.95,S.z1],.03,.03,7,0x6a4529);for(let i=1;i<n;i++){const z=lerp(S.z0,S.z1,i/n),y=rise*i/n;b.tube([x,y,z],[x,y+1.0,z],.012,.012,5,0xe6dfce);}
  /* boarded in underneath, for stairs with nothing behind them. S.shut: which sides can be seen and walked up to: -1 the x0 one, 1 the x1 */if(S.shut){const c=0x7a5236,Z=i=>lerp(S.z0,S.z1,i/n);for(const s of S.shut){const X=s<0?S.x0:S.x1,o=X+s*.012;b.st(7);for(let i=0;i<n;i++){const y=rise*(i+1)/n-.02,q=[[o,0,Z(i)],[o,0,Z(i+1)],[o,y,Z(i+1)],[o,y,Z(i)]];s>0?b.quad(...q,c):b.quad(q[1],q[0],q[3],q[2],c);}b.box(Math.min(X,X+s*.03),0,S.z1,Math.max(X,X+s*.03),.12,S.z0,0x5a3a26,true);b.solids.push([X-.05,X+.05,S.z1,S.z0-.42]);}
    b.st(7);b.box(S.x0-.04,0,S.z1-.05,S.x1,rise-.04,S.z1,c,true);b.solids.push([S.x0-.05,S.x1+.05,S.z1-.07,S.z1+.03]);}}
/* bits for outside */
const HX={
  lantern(p,x,y,z){p.box(x-.03,y,z,x+.03,y+.05,z+.18,0x22252a,true);p.box(x-.07,y-.22,z+.08,x+.07,y,z+.22,0x22252a);HX.lamps.push([x,y-.11,z+.15]);},lamps:[],
  /* its back at z, facing +z. back: turned about where it stands, for the far side of a house */
  bench(p,x,z,back){if(back&&!p.m){p.at(x,0,z+.42,Math.PI);HX.bench(p,0,0);p.m=null;HX.solid[HX.solid.length-1]=[x-.75,x+.75,z,z+.42];return;}for(const q of[-.36,.36])p.seat(x+q,z+.24,Math.PI,.47);const C=0x8a6a48,D=0x6a4a30;for(let k=0;k<4;k++)p.box(x-.75,.435,z+.045+k*.095,x+.75,.47,z+.125+k*.095,k%2?0x92724e:C,true);for(const[y,o]of[[.58,.025],[.70,.012],[.82,.0]])p.box(x-.75,y,z+o,x+.75,y+.085,z+o+.028,C,true);
    for(const q of[-.65,.65]){p.box(x+q-.03,-.4,z+.03,x+q+.03,.92,z+.075,D,true);p.box(x+q-.03,-.4,z+.34,x+q+.03,.66,z+.39,D);p.box(x+q-.035,.38,z+.05,x+q+.035,.435,z+.40,D,true);p.box(x+q-.04,.66,z+.04,x+q+.04,.69,z+.42,C,true);}HX.solid.push([x-.75,x+.75,z,z+.42]);},solid:[],
  pots(p,x,z){p.box(x-.36,-.5,z-.28,x+.98,.005,z+.33,0x8a867a);for(const[a,y,c]of[[0,0,0],[.62,0,.05],[.3,.42,.02]]){p.box(x+a-.27,y,z+c-.2,x+a+.27,y+.06,z+c+.2,0x7a5a3a,true);for(let k=0;k<4;k++){const q=x+a-.25+k*.166;p.tube([q,y+.05,z+c-.19],[q,y+.38,z+c],.012,.012,4,0x4a6a72);p.tube([q,y+.38,z+c],[q,y+.05,z+c+.19],.012,.012,4,0x4a6a72);}p.tube([x+a-.25,y+.38,z+c],[x+a+.25,y+.38,z+c],.014,.014,4,0x4a6a72);}HX.solid.push([x-.3,x+.9,z-.22,z+.25]);},
  tubs(p,x,z,n){for(let k=0;k<n;k++){const q=x+k*.55*(x>0?-1:1);p.box(q-.24,-.5,z-.24,q+.24,.005,z+.24,0x8a867a);p.tube([q,0,z],[q,.34,z],.15,.2,12,0xb06a45);p.tube([q,.3,z],[q,.32,z],.18,.18,12,0x33251b,true);for(let j=0;j<7;j++){const a=j*.9;p.geo(new THREE.SphereGeometry(.075,6,5),C=>C.set([0xd8503f,0xf0c23a,0xe8e4d8,0x5c7a34,0xb06ab0][(j+k)%5]),new THREE.Matrix4().setPosition(q+Math.cos(a)*.11,.42+(j%3)*.05,z+Math.sin(a)*.11));}}HX.solid.push([Math.min(x,x-(n-1)*.55)-.2,x+.2,z-.2,z+.2]);},
  /* a low front wall with a gap for the path, stopping short of the drive */
  wall(p,x0,zz,x1,h,c,gap,flip){const z=6.7,X=flip?[-3.3,x1]:[x0,3.2];for(const[a,b]of[[X[0],gap[0]],[gap[1],X[1]]]){if(b-a<.2)continue;p.box(a,-.8,z-.14,b,h,z+.14,c);p.box(a-.04,h,z-.18,b+.04,h+.08,z+.18,0xb8b2a2,true);HX.solid.push([a,b,z-.16,z+.16,h<1.2]);}for(const g of gap){p.box(g-.16,-.8,z-.18,g+.16,h+.3,z+.18,c);p.box(g-.2,h+.3,z-.22,g+.2,h+.4,z+.22,0xb8b2a2,true);HX.solid.push([g-.18,g+.18,z-.2,z+.2]);}HX.path=[gap[0]+.1,gap[1]-.1];HX.gate=[gap[1]+.0,h];},
  /* open-fronted: somewhere dry for the bike */
  shed(p,x0,x1,z0,z1,c,rc,barn){const h=barn?3.0:2.45,C=new THREE.Color(c),D=C.clone().multiplyScalar(.8);for(const[a,b,d,e]of[[x0,x0+.14,z0,z1],[x1-.14,x1,z0,z1],[x0,x1,z0,z0+.14]]){p.box(a,-.8,d,b,h,e,C);HX.solid.push([a,b,d,e]);}for(let k=1;k<9;k++){const q=lerp(x0,x1,k/9);p.box(q-.02,0,z0+.14,q+.02,h,z0+.16,D);}for(const x of[x0,x1-.18])p.box(x,0,z1-.18,x+.18,h,z1,0x6a4a30);p.box(x0,h-.2,z1-.2,x1,h,z1,0x6a4a30,true);
    p.box(x0-.2,h,z0-.2,x1+.2,h+.06,z1+.35,0x3a3a3a,true);p.quad([x0-.25,h+.05,z1+.4],[x1+.25,h+.05,z1+.4],[x1+.25,h+.75,z0-.25],[x0-.25,h+.75,z0-.25],rc,[[0,0,6,.4],[x1-x0,0,6,.4],[x1-x0,5,6,.4],[0,5,6,.4]]);for(const[x,s]of[[x0-.2,-1],[x1+.2,1]]){const A=[x,h,z1+.35],B=[x,h,z0-.2],E=[x,h+.72,z0-.2];s>0?p.tri(A,B,E,C):p.tri(B,A,E,C);}p.quad([x1+.2,h,z0-.2],[x0-.2,h,z0-.2],[x0-.2,h+.72,z0-.2],[x1+.2,h+.72,z0-.2],C);
    /* a workbench, a tyre or two, a lamp */
    p.box(x0+.2,.82,z0+.2,x1-.2,.88,z0+.75,0x8a6a48,true);for(const q of[x0+.3,x1-.3])p.box(q-.05,0,z0+.25,q+.05,.82,z0+.7,0x6a4a30);p.geo(new THREE.TorusGeometry(.25,.075,8,20),Q=>Q.set(0x1c1d20),new THREE.Matrix4().makeRotationX(.25).setPosition(x1-.7,.30,z0+.95));p.box(x0+.5,.88,z0+.3,x0+.95,1.12,z0+.55,0xb03a2a,true);HX.solid.push([x0,x1,z0,z0+.8]);HX.lamps.push([(x0+x1)/2,h-.12,(z0+z1)/2]);HX.drive=[x0,x1,z0,z1];HX.gdoor={x0:x0+.18,x1:x1-.18,z:z1+.03,h:h-.25,c:D.getHex()};}
};
/* ---- Skylark House: 22 by 18 metres, 24 floors above a lobby, lifts at the back in the middle ---- */
HPLANS.tower=()=>{const W=[11,0],HALL=[5,0xe2d8c4],HD=[4,0x3e4f5a],M=[12,0xdcd3c2],liftH=[{a:-2.2,b:-1,y0:0,y1:2.2,k:'lift'},{a:1,b:2.2,y0:0,y1:2.2,k:'lift'}],Y1=floorY(10),Y2=floorY(TOWER_FLOORS),BATH=[8,0xdfe6e4];
  const shaft=t=>[{ax:'x',at:-6.2,t:.24,a:t?-3.3:-10.7,b:t?3.3:10.7,h:liftH,fin:t?null:[12,0xb9a88c]}],cars=[[-2.62,-.58,-8.35,-6.0],[.58,2.62,-8.35,-6.0]],carSolid=[[-2.8,-2.62,-8.4,-6.2],[-.58,.58,-8.4,-6.2],[2.62,2.8,-8.4,-6.2],[-2.8,2.8,-8.6,-8.35]];
  const landing=(n,door)=>[...shaft(1),{ax:'z',at:-3.36,t:.12,a:-6.1,b:-3.3},{ax:'z',at:3.36,t:.12,a:-6.1,b:-3.3}];
  /* the landing: a runner, a floor number, a bench, a plant, lights */
  const hall=(b,g,n,r)=>{HF.rug(b,-2.9,2.9,-5.7,-3.7,0x3e4f5a,0xc9a45a);picMesh(g,canTex(256,160,(c,w,h)=>{c.fillStyle='#3e4f5a';c.fillRect(0,0,w,h);c.fillStyle='#ffd98a';c.textAlign='center';c.textBaseline='middle';c.font='900 120px Rubik, sans-serif';c.fillText(n,w/2,h/2+8);}),.62,.39,0,1.75,-6.07);b.plant(-2.95,-5.6,1.2,r);b.solids.push([-3.15,-2.75,-5.8,-5.4]);
    b.at(3.28,0,-4.75,-Math.PI/2).st(7);b.box(-.6,.40,.02,.6,.45,.40,0x7c5232,true);for(const q of[-.5,.5])b.box(q-.03,0,.06,q+.03,.40,.36,0x2b2b2e);b.m=null;b.solids.push([2.86,3.3,-5.35,-4.15]);for(const x of[-1.7,1.7]){b.st(9);b.box(x-.3,2.80,-4.95,x+.3,2.9,-4.45,0xb08a4a);b.st(6);b.box(x-.26,2.785,-4.91,x+.26,2.80,-4.49,0xffe7bd,true);}};
  return{seed:.62,wallC:0xc4bba8,wallS:0,lifts:true,levels:[
   {y:.12,ch:4.1,amb:0x8f8876,lampC:0xffe2b6,rooms:[{x0:-10.7,x1:10.7,z0:-6.1,z1:8.7,floor:M,wall:[5,0xe6dcc6],dado:[4,0x3e4f5a],ceil:0xf4eee0}],
    walls:[{ax:'x',at:8.85,a:-10.7,b:10.7,ea:.3,eb:.3,out:1,y0:-.4,top:4.4,h:[{a:-1.5,b:1.5,y0:0,y1:2.7,k:'gap'},{a:-9.9,b:-6.2,y0:.45,y1:3.5,k:'glass'},{a:-5.8,b:-2.1,y0:.45,y1:3.5,k:'glass'},{a:2.1,b:5.8,y0:.45,y1:3.5,k:'glass'},{a:6.2,b:9.9,y0:.45,y1:3.5,k:'glass'}].map(h=>({...h,fc:0x3e4f5a}))},
      {ax:'z',at:-10.85,a:-9,b:8.7,out:-1,y0:-.4,top:4.4},{ax:'z',at:10.85,a:-9,b:8.7,out:1,y0:-.4,top:4.4},{ax:'x',at:-8.85,a:-11,b:11,out:-1,y0:-.4,top:4.4},...shaft(0)],
    zones:[[-10.7,10.7,-6.2,9.0],...cars],solid:carSolid,lamps:[[-6.5,2.7,-2.5,1.3],[6.5,2.7,-2.5,1.3],[-6.5,2.7,4.5,1.3],[6.5,2.7,4.5,1.3],[0,2.7,-4.0,1.3],[0,2.7,1,1.2],[0,2.7,6.0,1.1],[-9.6,1.8,-.5,.7]],
    spots:[{k:'concierge',x:6.6,z:-1.1,r:2.2}],furnish:furnishLobby},
   {y:Y1,ch:2.9,rooms:[{x0:-3.3,x1:3.3,z0:-6.1,z1:-3.3,floor:[3,0x4a4038],wall:HALL,dado:HD},{x0:-5.6,x1:-.2,z0:-3.3,z1:8.7,floor:[1,0x9a7450],wall:W},{x0:-10.7,x1:-5.6,z0:-3.3,z1:-.1,floor:[2,0x8fa0a4],wall:BATH},{x0:-10.7,x1:-5.6,z0:-.1,z1:8.7,floor:[3,0xb3a690],wall:W}],
    walls:[...landing(),{ax:'x',at:-3.3,t:.2,a:-10.7,b:3.36,h:[hDoor(-2.2,-1.2,{hi:'a',s:1,c:0x2f5a62,n:'the front door',k:'front'})]},{ax:'z',at:-.14,t:.12,a:-3.2,b:8.7},{ax:'z',at:-5.6,a:-3.2,b:8.7,h:[hDoor(-2.3,-1.4,{hi:'a',s:-1,c:0xe6dfce,n:'the bathroom door'}),hDoor(.5,1.4,{hi:'a',s:-1,c:0xe6dfce,n:'the bedroom door'})]},{ax:'x',at:-.1,a:-10.7,b:-5.6},
      {ax:'x',at:8.85,a:-10.7,b:-.08,ea:.3,out:1,top:3.4,h:[hWin(-9.6,-6.9,.55,2.45,{bar:false}),hWin(-4.9,-2.5,.35,2.5,{bar:false}),hDoor(-1.9,-.8,{hi:'a',s:-1,c:0x3e4f5a,n:'the balcony door',glass:1},{y1:2.3,k:'glass'})]},{ax:'z',at:-10.85,a:-3.3,b:8.7,out:-1,top:3.4,h:[hWin(2.6,5.4,.7,2.4,{bar:false}),hWin(-2.2,-1.3,1.3,2.3,{bar:false})]}],
    zones:[[-3.3,3.3,-6.1,-3.2],[-10.7,-.2,-3.4,8.85],[-10.7,-.2,8.8,11.0],...cars],bal:8.98,solid:[...carSolid,[-11,-.1,11.0,11.3],[-11.2,-10.75,8.9,11.2],[-.22,-.05,8.9,11.2]],
    lamps:[[-1.7,2.5,-4.7,.9],[1.7,2.5,-4.7,.9],[-2.6,2.1,-.9,1.1],[-2.9,2.1,4.4,1.1],[-.9,1.5,7.6,.7],[-10.1,.9,2.0,.8],[-10.1,.9,4.6,.8],[-7.8,2.3,-1.7,1.1]],
    spots:[{k:'bed',x:-9.3,z:3.3,r:1.9},{k:'kettle',x:-1.0,z:-.55,r:1.4},{k:'keys',x:-5.35,z:-2.75,r:1.0},{k:'wardrobe',x:-7.6,z:.4,r:1.2},{k:'sale',x:-.55,z:-3.5,r:1.3}],start:[-7.0,3.3,2.95],
    furnish(b,g,e,r){hall(b,g,'10',r);
      HF.kitchen(b,-.22,.6,-Math.PI/2,1.55,{c:0x54707a,sink:.1,hob:1.05,kettle:-.95,fan:1.05,tile:0xe8dfca,top:0xc9b48a,fr:1,frc:0xc9ccd0});HF.table(b,-3.3,.6,.45,.7,0xb08a5a,[[-.72,-.3,-Math.PI/2],[-.72,.35,-Math.PI/2],[.72,0,Math.PI/2]]);hSet(g,-3.3,.80,.5);HF.pegs(b,-5.5,-2.8,Math.PI/2,0xc4523e);
      HF.sofa(b,-.24,5.4,-Math.PI/2,0xc48a35,1.0);HF.tv(b,-5.5,5.4,Math.PI/2,.8,0x3a4a52);HF.rug(b,-4.2,-1.4,4.0,6.8,0x3e4f5a,0xd9cdb4);HF.low(b,-2.3,5.4,.42,0xb08a5a);HF.shelf(b,-5.5,2.9,Math.PI/2,.6,2.0,r);HF.lamp(b,-3.3,.6,1.8,2.9,0xc48a35);HF.lamp(b,-2.6,5.4,2.1,2.9,0x54707a);HF.floorlamp(b,-.55,7.0);b.plant(-5.1,8.2,1.4,r);b.solids.push([-5.3,-4.9,8.0,8.4]);
      HF.bed(b,-10.68,3.3,Math.PI/2,0x54707a,{w:.84});HF.wardrobe(b,-7.6,-.02,0,0x54606a,.9);HF.rug(b,-8.6,-6.6,1.8,4.8,0xe2d9c4,0xc98463);HF.table(b,-8.3,8.2,.8,.34,0xb08a5a,[[.1,-.62,Math.PI]]);HF.helmet(b,-7.8,.77,8.2,0xe8812a);HF.lamp(b,-7.8,4.4,2.2,2.9,0xe6dfce);
      HF.bath(b,-9.7,-.2-.0,Math.PI);HF.rug(b,-10.3,-9.0,-1.85,-1.15,0xe6e2d4,0x54707a);/* somewhere to read, by the bed */HF.sofa(b,-5.68,6.2,-Math.PI/2,0xb06a45,.55);HF.floorlamp(b,-5.95,7.25);HF.pic(b,g,1,1.0,-5.675,1.75,4.2,-Math.PI/2);HF.shower(b,-10.2,-3.18,0);HF.basin(b,-8.2,-3.18,0,0x54707a);HF.loo(b,-6.9,-3.18,0);HF.lamp(b,-7.8,-1.7,2.3,2.9,0xb8bcc2);
      HF.pic(b,g,2,1.2,-.215,1.75,5.4,-Math.PI/2);HF.pic(b,g,racePic(2),.9,-5.51,1.7,-.45,Math.PI/2);HF.curtain(b,'x',8.68,-9.6,-6.9,.1,2.6,-1,0xc98463);HF.curtain(b,'x',8.68,-4.9,-2.5,.1,2.6,-1,0xd9cdb4);HF.curtain(b,'z',-10.68,2.6,5.4,.62,2.5,1,0xc98463);
      /* next door, who's never in */
      b.st(0);b.box(1.2,0,-3.43,2.2,2.05,-3.40,0x2f5a62,true);b.box(1.12,0,-3.42,1.2,2.13,-3.38,0xe9e4d8);b.box(2.2,0,-3.42,2.28,2.13,-3.38,0xe9e4d8);b.box(1.12,2.05,-3.42,2.28,2.13,-3.38,0xe9e4d8);b.st(9);b.ball(1.32,1.02,-3.47,.03,0xc9b26a);
      balcony(e,-10.75,-.25);HX.bistro(e,-3.6,10.5,b);HX.tubs2(e,-10.1,10.5,3);e.box(-.24,0,9,-.08,2.3,11.1,0xb9c4c2,true);b.solids.push([-10.5,-8.4,10.3,10.9]);}},
   {y:Y2,ch:3.0,rooms:[{x0:-3.3,x1:3.3,z0:-6.1,z1:-3.3,floor:[3,0x4a4038],wall:HALL,dado:HD},{x0:-4,x1:10.7,z0:-3.3,z1:8.7,floor:[1,0x7a5236],wall:W,ceil:0xf6f2e8},{x0:-10.7,x1:-4,z0:-3.3,z1:.4,floor:[12,0xcfd6d4],wall:[12,0xe2e4de]},{x0:-10.7,x1:-4,z0:.4,z1:8.7,floor:[3,0xc3b8a2],wall:W,ceil:0xf6f2e8}],
    walls:[...landing(),{ax:'x',at:-3.3,t:.2,a:-10.7,b:10.7,h:[hDoor(-.6,.6,{hi:'a',s:1,c:0x7c2f2a,n:'the front door',k:'front'},{y1:2.2})]},{ax:'z',at:-4,a:-3.2,b:8.7,h:[hDoor(-1.9,-1.0,{hi:'a',s:-1,c:0xe6dfce,n:'the bathroom door'}),hDoor(1.3,2.2,{hi:'a',s:-1,c:0xe6dfce,n:'the bedroom door'})]},{ax:'x',at:.4,a:-10.7,b:-4},
      {ax:'x',at:8.85,a:-10.7,b:10.7,ea:.3,eb:.3,out:1,top:3.4,h:[hWin(-9.8,-5.0,.35,2.6,{bar:false,n:4}),hWin(-3.3,.9,.15,2.65,{bar:false,n:3}),hDoor(1.5,2.7,{hi:'a',s:-1,c:0x3e4f5a,n:'the balcony door',glass:1},{y1:2.4,k:'glass'}),hWin(3.3,9.9,.15,2.65,{bar:false,n:5})]},
      {ax:'z',at:-10.85,a:-3.3,b:8.7,out:-1,top:3.4,h:[hWin(2.6,7.2,.5,2.6,{bar:false,n:3}),hWin(-2.6,-.9,1.1,2.5,{bar:false})]},{ax:'z',at:10.85,a:-3.3,b:8.7,out:1,top:3.4,h:[hWin(1.0,7.8,.35,2.6,{bar:false,n:5})]}],
    zones:[[-3.3,3.3,-6.1,-3.2],[-10.7,10.7,-3.4,8.85],[-10.7,10.7,8.8,11.0],...cars],bal:8.98,solid:[...carSolid,[-11,11,11.0,11.3],[-11.2,-10.75,8.9,11.2],[10.75,11.2,8.9,11.2]],
    lamps:[[-1.7,2.5,-4.7,.9],[1.7,2.5,-4.7,.9],[7.2,2.0,-.6,1.2],[1.6,2.4,.6,1.1],[7.4,2.0,5.2,1.2],[.2,1.5,6.9,.9],[-10,.95,3.0,.9],[-10,.95,6.0,.9],[-5.4,2.2,4.4,.8],[-7.4,2.4,-1.4,1.2]],
    spots:[{k:'bed',x:-9.1,z:4.5,r:2.0},{k:'kettle',x:6.0,z:-2.6,r:1.4},{k:'keys',x:1.5,z:-3.0,r:1.0},{k:'wardrobe',x:-7.4,z:.9,r:1.2},{k:'sale',x:1.35,z:-3.5,r:1.2}],start:[-6.4,4.5,2.9],
    furnish(b,g,e,r){hall(b,g,'24',r);
      HF.kitchen(b,7.2,-3.18,0,2.4,{c:0x2f3f48,sink:.7,hob:-.4+2.1,kettle:-1.25,fan:1.7,tile:0xd8cdb4,top:0xe6e1d4,fr:1,frc:0x2f3f48});HF.island(b,7.0,-.75,1.35,.42,0x3e5560,0xe6e1d4);foodAt(g,'cake',6.4,.93,-.75,.3);foodAt(g,'mug',7.5,.93,-.7,.12);b.st(0);b.tube([7.9,.93,-.8],[7.9,1.05,-.8],.13,.17,14,0xd8b45a);for(let k=0;k<5;k++)b.ball(7.9+Math.cos(k*1.3)*.07,1.08,-.8+Math.sin(k*1.3)*.07,.05,[0xc4402f,0x7a9a3a,0xe8a23a][k%3]);
      HF.pegs(b,1.5,-3.18,0,0x22252a);HF.table(b,1.2,.6,.6,1.15,0x6a4529,[[-.85,-.6,-Math.PI/2],[-.85,.5,-Math.PI/2],[.85,-.6,Math.PI/2],[.85,.5,Math.PI/2]]);hSet(g,1.2,.80,.1);
      HF.sofa(b,7.4,2.9,0,0xb5543a,1.3);HF.sofa(b,10.2,5.4,-Math.PI/2,0x2f5a62,.62);HF.rug(b,5.2,9.4,3.5,7.2,0xd9cdb4,0x7c2f2a);HF.low(b,7.4,5.1,.55,0x6a4529);HF.tv(b,4.9,5.3,Math.PI/2,.9,0x2b2b2e);HF.floorlamp(b,5.6,2.6);HF.shelf(b,-3.92,4.4,Math.PI/2,.9,2.2,r);HF.shelf(b,-3.92,6.5,Math.PI/2,.9,2.2,r);HF.sofa(b,-.6,7.2,Math.PI*.5+0,0x3a5a54,.6);b.plant(10.2,8.2,1.7,r);b.plant(-3.4,8.2,1.5,r);b.plant(3.0,-2.8,1.3,r);b.solids.push([10,10.5,7.9,8.4],[-3.6,-3.2,8.0,8.4],[2.8,3.2,-3.1,-2.6]);
      for(const x of[6.3,7.7])HF.lamp(b,x,-.75,2.0,3.0,0xb08a4a);HF.lamp(b,1.2,.1,1.95,3.0,0xb08a4a);HF.lamp(b,1.2,1.1,1.95,3.0,0xb08a4a);
      HF.bed(b,-10.68,4.5,Math.PI/2,0x7c2f2a,{w:1.0,wood:0x3a2a20});HF.wardrobe(b,-7.4,.48,0,0x4a3a30,1.5);HF.rug(b,-8.7,-5.2,2.6,6.6,0xe6dcc6,0x3e4f5a);HF.sofa(b,-5.0,8.1,Math.PI,0xd8c4a4,.55);HF.floorlamp(b,-5.85,8.35);HF.pic(b,g,2,1.2,-4.075,1.75,4.8,-Math.PI/2);/* a padded bench across the foot of the bed */b.st(7);for(const z of[3.85,5.15])for(const x of[-8.42,-8.10])b.tube([x,0,z],[x,.32,z],.018,.028,8,0x3a2a20);b.box(-8.48,.31,3.76,-8.04,.36,5.24,0x3a2a20,true);b.st(3);b.soft(-8.50,.36,3.74,-8.02,.465,5.26,0x3e4f5a,.035,.010);for(const z of[4.1,4.9])b.seat(-8.26,z,-Math.PI/2,.475,true);b.solids.push([-8.48,-8.04,3.76,5.24]);HF.table(b,-7.3,8.25,.8,.32,0x3a2a20,[[0,-.6,Math.PI]]);HF.lamp(b,-6.6,4.5,2.3,3.0,0xe6dfce);
      HF.bath(b,-9.2,.3,Math.PI,true);HF.shower(b,-10.2,-3.18,0);HF.basin(b,-8.6,-3.18,0,0x3a2a20);HF.basin(b,-7.6,-3.18,0,0x3a2a20);HF.loo(b,-6.2,-3.18,0);b.plant(-6.6,-.1,1.1,r);HF.lamp(b,-7.4,-1.4,2.4,3.0,0xb8bcc2);
      HF.pic(b,g,3,1.5,-1.9,1.75,-3.18,0);HF.pic(b,g,racePic(4),1.1,-3.92,1.75,.1,Math.PI/2);HF.helmet(b,4.95+.15,.52,4.2,0xe6dcc0);
      balcony(e,-10.75,10.75);HX.bistro(e,-2.2,10.5,b);HX.lounger(e,6.2,10.5,b);HX.lounger(e,8.6,10.5,b);HX.tubs2(e,-10.1,10.5,6);HX.tubs2(e,2.6,10.6,3);b.solids.push([-10.5,-6.3,10.3,10.9],[2.3,4.4,10.4,11]);}},
   cpkPlan(shaft(1),cars,carSolid)],   /* level 3 is under the ground: js/carpark.js */
   outside:towerOutside};};
/* boards underfoot; the slab and the railings are part of the tower itself */
function balcony(e,x0,x1){for(let x=x0;x<x1-.05;x+=.30)e.box(x,-.02,9.0,Math.min(x+.285,x1),.03,10.98,(Math.round(x/.3)%2)?0x5c4632:0x64503a);e.box(x0,2.86,9.0,x1,2.9,9.12,0xffe2b0,true);}
HX.bistro=(p,x,z,b)=>{p.tube([x,.03,z],[x,.72,z],.03,.03,7,0x2e2e2e);p.tube([x,.72,z],[x,.75,z],.38,.38,18,0x8a8e90,true);b.solids.push([x-.28,x+.28,z-.28,z+.28]);for(const s of[-1,1]){const X=x+s*.78;for(const a of[-.17,.17])for(const c of[-.17,.17])p.tube([X+a,.03,z+c],[X+a*.9,.45,z+c*.9],.013,.013,4,0x2e2e2e);p.cbox(X,.46,z,.4,.03,.4,0x8a6a4a,true);p.cbox(X+s*.19,.76,z,.03,.18,.38,0x8a6a4a,true);p.seat(X-s*.02,z,s*Math.PI/2,.475,true);for(const c of[-.17,.17])p.tube([X+s*.18,.45,z+c],[X+s*.19,.86,z+c],.013,.013,4,0x2e2e2e);b.solids.push([X-.2,X+.2,z-.2,z+.2]);}};
HX.lounger=(p,x,z,b)=>{p.seat(x+.36,z,Math.PI/2,.475,'lounge');const W=0x8a6440,W2=0xa87c4e,C=new THREE.Color(0xd4c8ae),D=C.clone().multiplyScalar(.86);for(const s of[-1,1])p.box(x-.57,.25,z+s*.33-.025,x+.95,.31,z+s*.33+.025,W,true);for(let k=0;k<7;k++)p.box(x-.55+k*.16,.31,z-.33,x-.43+k*.16,.335,z+.33,W2,true);for(const q of[-.46,.82])for(const c of[-.31,.31])p.tube([x+q,.03,z+c],[x+q,.26,z+c],.024,.030,7,W);
  /* the back, propped up on a strut, and a mattress that bends with it: the top of it is where somebody lying down is */
  p.quad([x+.53,.33,z+.32],[x+.97,.84,z+.32],[x+.97,.84,z-.32],[x+.53,.33,z-.32],W2);for(const c of[-.22,.22])p.tube([x+.86,.70,z+c],[x+.92,.28,z+c],.014,.014,5,W);p.soft(x-.56,.336,z-.30,x+.53,.442,z+.30,C,.035,.004,.05);
  const T=[[.50,.350,.442],[.60,.440,.535],[.80,.670,.765],[.955,.850,.930]],n=[-.0,-.012,-.012,-.02];for(let k=1;k<4;k++){const[a,l,h]=T[k-1],[e,m,o]=T[k];p.quad([x+a-.03,h,z+.30],[x+e-.03,o,z+.30],[x+e-.03,o,z-.30],[x+a-.03,h,z-.30],C);for(const s of[-1,1]){const A=[x+a,l,z+s*.30],B=[x+e,m,z+s*.30],E=[x+e-.03,o,z+s*.30],F=[x+a-.03,h,z+s*.30];s>0?p.quad(A,B,E,F,D):p.quad(B,A,F,E,D);}p.quad([x+e,m,z+.30],[x+a,l,z+.30],[x+a,l,z-.30],[x+e,m,z-.30],D);}p.quad([x+.955,.850,z+.30],[x+.955,.850,z-.30],[x+.925,.930,z-.30],[x+.925,.930,z+.30],D);
  p.soft(x+.70,.795,z-.22,x+.90,.875,z+.22,0xf4eee0,.03,.01);b.solids.push([x-.57,x+.95,z-.34,z+.34]);};
HX.tubs2=(p,x,z,n)=>{for(let k=0;k<n;k++){const q=x+k*.7;p.box(q-.3,.03,z-.18,q+.3,.48,z+.18,0x3e4f5a);p.box(q-.27,.46,z-.15,q+.27,.47,z+.15,0x3a2c22,true);for(let j=0;j<9;j++){const a=j*2.4;p.geo(new THREE.SphereGeometry(.09,6,5),C=>C.set([0x5c7a34,0x6a8a3c,0xd8503f,0x5c7a34,0xe8d9f0,0xf0c23a][(j+k)%6]),new THREE.Matrix4().setPosition(q+Math.cos(a)*.18,.56+(j%4)*.06,z+Math.sin(a)*.09));}}};
function furnishLobby(b,g,e,r){
  /* concierge: a long desk in panelling with a stone top, somebody behind it, a screen, a bell, flowers */
  const X=6.6;b.st(4);b.box(X-2.2,0,-2.5,X+2.2,1.05,-1.9,0x3e4f5a);b.st(12);b.box(X-2.3,1.05,-2.6,X+2.3,1.11,-1.78,0xe6e1d4,true);b.st(9);b.box(X-2.2,.12,-1.9,X+2.2,.16,-1.885,0xb08a4a);b.shade(X,-2.1,5,1.9,.55);b.solids.push([X-2.3,X+2.3,-2.6,-1.8]);b.solids.push([8.9,10.7,-2.6,-2.4]);
  b.at(X-1.1,1.11,-2.2,Math.PI).st(0);b.box(-.05,0,.02,.05,.12,.08,0x202226);b.box(-.27,.1,.02,.27,.44,.06,0x202226);b.st(6);b.box(-.25,.12,.0,.25,.42,.02,0x4f8aa4);b.m=null;b.st(9);b.tube([X+.5,1.11,-1.98],[X+.5,1.12,-1.98],.06,.06,14,0x2b2b2e,true);b.ball(X+.5,1.125,-1.98,.048,0xd8b45a,.036);
  b.st(0);b.tube([X+1.6,1.11,-2.2],[X+1.6,1.42,-2.2],.07,.10,12,0x2f6a72,true);for(let k=0;k<11;k++){const a=k*2.4;b.ball(X+1.6+Math.cos(a)*.14,1.52+(k%4)*.08,-2.2+Math.sin(a)*.14,.075,[0xe8b23a,0xf0ece2,0xc4523e,0x5c7a34][k%4]);}
  b.people.push(look(r,{kind:'staff',top:0x3e4f5a,leg:0x22252c,x:X-.2,z:-3.05,yaw:Math.PI,pose:3}));picMesh(g,boardTex(['SKYLARK HOUSE','Concierge'],'#22343e','#ffd98a'),3.0,.94,X,2.75,-6.06);
  /* post boxes: a brass wall of them */
  b.at(-6.9,0,-6.06,0).st(7);b.box(-2.3,.55,0,2.3,2.15,.20,0x5a4632);for(let i=0;i<12;i++)for(let j=0;j<4;j++){const x=-2.2+i*.37,y=.62+j*.37;b.st(9);b.box(x,y,.20,x+.34,y+.34,.215,0xb9944e,true);b.st(0);b.box(x+.06,y+.23,.215,x+.28,y+.26,.219,0x2a2118,true);b.st(9);b.ball(x+.17,y+.11,.222,.014,0xe6d8a8);}b.m=null;b.shade(-6.9,-5.8,4.8,1.1,.45);b.solids.push([-9.2,-4.6,-6.1,-5.84]);
  picMesh(g,boardTex(['POST'],'#22343e','#ffd98a',512,96),1.5,.28,-6.9,2.45,-6.06);
  /* a letter or two sticking out */
  b.st(0);b.box(-7.4,1.24,-5.85,-7.2,1.25,-5.74,0xf0ece2,true);b.box(-5.5,.87,-5.85,-5.3,.88,-5.76,0xe0d2a8,true);
  /* seating round a table on a big rug, more by the window */
  HF.rug(b,-9.4,-3.6,-2.6,2.2,0x3e4f5a,0xd9cdb4);HF.sofa(b,-6.5,-2.6,0,0xc48a35,1.15);HF.sofa(b,-9.3,-.3,Math.PI/2,0x2f5a62,.55);HF.sofa(b,-3.7,-.3,-Math.PI/2,0x2f5a62,.55);HF.low(b,-6.5,-.2,.6,0x6a4529);b.st(0);b.box(-6.8,.43,-.4,-6.5,.45,-.12,0xd8d0bc,true);b.box(-6.42,.43,-.25,-6.2,.445,.05,0xb0406a,true);HF.floorlamp(b,-9.8,-1.6);
  HF.sofa(b,-6.9,8.5,Math.PI,0xb5543a,1.15);HF.sofa(b,6.6,8.5,Math.PI,0xb5543a,1.15);HF.low(b,6.6,6.9,.42,0x6a4529);b.people.push(look(r,{x:-6.9,y:.02,z:8.05,yaw:0,pose:11,kind:'coat'}));
  for(const[x,z,h]of[[-10.1,8.1,1.9],[10.1,8.1,1.9],[-3.3,-5.5,1.5],[3.3,-5.5,1.5],[-2.3,8.1,1.3],[2.3,8.1,1.3]]){b.at(x,0,z,0).st(0);b.box(-.28,0,-.28,.28,.42,.28,0xe6e1d4);b.box(-.25,.40,-.25,.25,.425,.25,0x33251b,true);b.m=null;b.plant(x,z,h,r);b.solids.push([x-.28,x+.28,z-.28,z+.28]);}
  /* a runner from the doors to the lifts, brass lights overhead */
  b.st(3);b.box(-1.2,.031,-5.9,1.2,.036,8.9,0x7c2f2a,true);b.box(-1.08,.036,-5.8,1.08,.039,8.8,0x8a3b32,true);
  for(const[x,z]of[[-6.5,-.3],[6.5,-2],[0,-3.6],[0,1.2],[0,6],[-6.5,5],[6.5,5]]){b.st(9);b.tube([x,3.2,z],[x,4.1,z],.012,.012,5,0xb08a4a);for(const q of[.55,.36]){b.tube([x,3.2-(.55-q),z],[x,3.24-(.55-q),z],q,q,24,0xb08a4a);}b.st(6);b.tube([x,3.17,z],[x,3.2,z],.52,.52,24,0xffe2ae);b.quadDisc(x,3.17,z,.52,0xffe7bd);}
  picMesh(g,canTex(512,360,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#f0c27a');gr.addColorStop(1,'#c8643c');c.fillStyle=gr;c.fillRect(0,0,w,h);c.strokeStyle='#22343e';c.lineWidth=7;c.lineCap='round';for(let k=0;k<9;k++){const x=70+(k*97)%380,y=60+(k*61)%190,s=10+k%3*7;c.beginPath();c.moveTo(x-s*2,y-s*.6);c.quadraticCurveTo(x-s,y-s,x,y);c.quadraticCurveTo(x+s,y-s,x+s*2,y-s*.6);c.stroke();}c.fillStyle='#3e5560';for(let q=0;q<3;q++){c.globalAlpha=.5+q*.2;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=16)c.lineTo(x,h*(.72+q*.08)+Math.sin(x*.013*(q+1)+q)*16);c.lineTo(w,h);c.fill();}c.globalAlpha=1;}),3.2,2.2,-10.68,2.1,2.6,Math.PI/2);
}
/* the outside: painted window walls, a balcony each side of every floor, a lit crown. The two flats' own walls are kept apart, since
   from the street they're part of the painted front (L.skin) and from inside they have real windows */
function towerOutside(p,B){
  const F=k=>floorY(k),top=floorY(TOWER_FLOORS+1),S=3.4,seed=.62,C=new THREE.Color(0xd9d0bd),A=new THREE.Color(0xb5603c),fb=[60,999];
  /* a stretch of painted wall between two floors: which side, from where to where */
  const face=(q,ax,at,s,u0,u1,k0,k1,o)=>{const U=u=>u-(ax==='x'?-11:-9),y0=F(k0),y1=F(k1),A_=(u,y)=>ax==='x'?[u,y,at]:[at,y,u],fl=(ax==='x')===(s>0),l=fl?[[u0,y0],[u1,y0],[u1,y1],[u0,y1]]:[[u1,y0],[u0,y0],[u0,y1],[u1,y1]];q.quad(...l.map(k=>A_(...k)),C,l.map(([u,y])=>[U(u)+.4,y,3.4,seed]),[ax==='x'?22.8:18.8,999]);};
  const T=TOWER_FLOORS,sk=[null,new GB(true),new GB(true)];
  /* front: floor 10 on the left and all of 24 are the flats */
  face(p,'x',9,1,-11,11,1,10);face(p,'x',9,1,0,11,10,11);face(sk[1],'x',9,1,-11,0,10,11);face(p,'x',9,1,-11,11,11,T);face(sk[2],'x',9,1,-11,11,T,T+1);
  face(p,'x',-9,-1,-11,11,1,T+1);
  face(p,'z',-11,-1,-9,9,1,10);face(p,'z',-11,-1,-9,-3.3,10,11);face(sk[1],'z',-11,-1,-3.3,9,10,11);face(p,'z',-11,-1,-9,9,11,T);face(p,'z',-11,-1,-9,-3.3,T,T+1);face(sk[2],'z',-11,-1,-3.3,9,T,T+1);
  face(p,'z',11,1,-9,9,1,T);face(p,'z',11,1,-9,-3.3,T,T+1);face(sk[2],'z',11,1,-3.3,9,T,T+1);
  sk.forEach((q,i)=>{if(!q)return;const m=new THREE.Mesh(q.build(),blockMat);m.castShadow=m.receiveShadow=true;B.g.add(m);B.levels[i].skin=m;});
  /* stone band over the lobby, copper fins up the corners and the middle, a canopy over the door */
  p.box(-11.15,4.15,-9.15,11.15,4.62,9.15,0xc9bfa8,true);for(const x of[-11.12,10.72])for(const z of[-9.12,8.72])p.box(x,4.6,z,x+.4,top+1.2,z+.4,A);p.box(-.16,4.6,9,.16,F(T)-.1,11.35,A);
  p.box(-3.2,3.05,9,3.2,3.3,12.2,0x3e4f5a,true);p.box(-3.0,3.03,9.2,3.0,3.05,12.0,0xffe7bd,true);for(const x of[-2.9,2.9])p.tube([x,-.5,11.9],[x,3.05,11.9],.09,.09,9,0xb08a4a);
  /* balconies: slab, glass front, handrail; every one on the front, two to a floor, the top one the full width */
  for(let k=1;k<=T;k++){const y=F(k);for(const[a,c]of k===T?[[-11,11]]:[[-11,-.16],[.16,11]]){p.box(a,y-.24,9,c,y-.02,11.3,0xcfc5b0,true);p.box(a,y-.02,11.12,c,y+.1,11.3,0xb9ae98);
      for(const h of[1.08])p.box(a,y+h,11.14,c,y+h+.06,11.26,0x3e4f5a,true);for(const[x,x2]of[[a,a+.12],[c-.12,c]]){p.box(x,y+1.08,9,x2,y+1.14,11.2,0x3e4f5a,true);}const n=Math.round((c-a)/1.8);for(let i=0;i<=n;i++){const x=lerp(a+.04,c-.04,i/n);p.box(x-.025,y,11.17,x+.025,y+1.1,11.23,0x3e4f5a);}
      B.rail.push([a,c,y]);if(k%3===(a<0?0:1)&&k!==10&&k<T){p.cbox(a+1.6,y+.42,10.4,.6,.05,.6,0x8a6a4a,true);p.box(a+4,y,10.5,a+5.4,y+.4,10.9,[0x3e4f5a,0x7a4a38,0x5a6a44][k%4%3]);p.box(a+4.05,y+.4,10.52,a+5.35,y+.72,10.88,0x5c7a34);}}}
  /* the crown */
  p.box(-11.2,top-.05,-9.2,11.2,top+.35,9.2,0xc9bfa8,true);for(const[a,b,c,d]of[[-11.1,-9.1,11.1,-8.85],[-11.1,8.85,11.1,9.1],[-11.1,-9.1,-10.85,9.1],[10.85,-9.1,11.1,9.1]])p.box(a,top+.35,b,c,top+1.15,d,C);p.box(-6.5,top+.35,-6,6.5,top+4.2,4,0xb9b0a0);p.box(-6.7,top+4.2,-6.2,6.7,top+4.5,4.2,A,true);for(let k=0;k<13;k++)p.box(-6.4+k*1.03,top+.35,4,-6.1+k*1.03,top+4.2,4.3,A);
  p.box(-9.6,top+.35,-5,-7.4,top+1.8,-2,0x9a9c9e);p.box(7.4,top+.35,-3,9.8,top+1.9,1,0x9a9c9e);p.tube([0,top+4.5,-2],[0,top+15,-2],.22,.06,7,0x888a8c);p.tube([-1.3,top+4.5,-4],[-1.3,top+9,-4],.06,.04,5,0x888a8c);
  B.top=top;
}

/* ---- putting them up ---- */
function hCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.anisotropy=8;return{c,g:c.getContext('2d'),t};}
const hFit=(g,s,w,px,f)=>{do g.font=f.replace('#',px);while(g.measureText(s).width>w&&--px>10);};
function buildHomes(){
  const lampM=lampHeadMat;
  for(const k in HSITES){const s=HSITES[k],pl=HPLANS[k](),B={k,...s,rx:s.oz,rz:-s.ox,name:k==='tower'?'Skylark House':HOMES.find(h=>h.b===k).name,levels:pl.levels,stairs:pl.stairs||null,lifts:!!pl.lifts,seed:pl.seed,wallC:new THREE.Color(pl.wallC),wallS:pl.wallS,rail:[],g:new THREE.Group()};
    if(B.stairs)B.stairs.rail=B.stairs.open?B.stairs.x0+.05:k==='farm'?B.stairs.x1+.02:B.stairs.x0-.0;HPLANS._s=B.stairs;Object.assign(HX,{lamps:[],solid:[],drive:null,path:null,gate:null,yard:null,sale:null,plate:null,steps:null,deck:null,gdoor:null,yc:0});
    B.g.position.set(B.x,B.y,B.z);B.g.rotation.y=Math.atan2(B.ox,B.oz);scene.add(B.g);HBLD.push(B);
    B.levels.forEach((L,i)=>buildLevel(B,i));
    const p=new GB(true),edge=B.edge=Math.hypot(B.x-B.front.x,B.z-B.front.z)+1.5-(B.pv?3:0);pl.outside(p,B);
    if(HX.drive){const[x0,x1,z0,z1]=HX.drive;B.shed=HX.drive;B.flats=[[x0,x1,z0,z1],...(HX.yard||[[x0,x1,z1,edge+.2]])];const nv=k in NVPLANS,yc=HX.yc||(nv?0xa9afb8:0x8d8674);p.box(x0,-.7,z0,x1,.06,z1,yc);
      for(const[a,c,d,e]of B.flats.slice(1)){p.box(a,-.7,d,c,.06,e,yc);const n=Math.round((c-a)*(e-d)*1.1);for(let i=0;i<n;i++){const x=lerp(a+.1,c-.2,hash2(i,3)),z=lerp(d,e-.2,hash2(i,9));p.box(x,.055,z,x+.12,.068,z+.09,nv&&!HX.yc?i%2?0xb9c0ca:0x969ca6:i%2?0xa39c8a:0x746e60);}}}
    if(HX.deck)B.flats.push(...HX.deck);
    if(HX.steps){const[a,c,d,e]=HX.steps;for(let z=d;z<e;z+=.62)p.box(a,-.4,z,c,.05,z+.56,0xa8a294);for(let x=c;x<3.2;x+=.62)p.box(x,-.4,d,x+.56,.05,d+.9,0x9a9486);}
    if(HX.path){const[a,c]=HX.path;for(let z=B.levels[0].zones[0][3]+.7;z<edge-.4;z+=.62)p.box(a+.05,-.4,z,c-.05,.05,z+.56,((z*7)|0)%2?0xa8a294:0x9a9486);}
    if(k==='tower'){p.box(-11.6,-.35,-9.6,11.6,.02,9.02,0x8a857a);p.box(-9.5,-.7,9,9.5,.05,edge+.1,0xb0a894);for(let q=0;q<5;q++)for(const e of[-1,1]){const x=e*(4+q*1.25),z=edge-1.2;if(q>3)continue;p.box(x-.5,-.2,z-.5,x+.5,.5,z+.5,0xc9bfa8);p.geo(new THREE.SphereGeometry(.48,9,7),C=>C.set(q%2?0x5c7a34:0x4c6a32),new THREE.Matrix4().setPosition(x,.85,z));HX.solid.push([x-.5,x+.5,z-.5,z+.5]);}for(const x of[-2.9,2.9])HX.solid.push([x-.12,x+.12,11.78,12.02]);}
    const m=new THREE.Mesh(p.build(),blockMat);m.castShadow=m.receiveShadow=true;B.g.add(m);B.ext=m;
    /* lamps by doors, and the light they throw after dark */
    if(k==='tower')for(const x of[-2.4,2.4])HX.lamps.push([x,2.98,10.5]);
    {const q=new GB();for(const[x,y,z]of HX.lamps)q.cbox(x,y,z,.1,.16,.1,0xffffff,true);const l=new THREE.Mesh(q.build(),lampM);B.g.add(l);for(const[x,,z]of HX.lamps){const o=new THREE.Mesh(new THREE.PlaneGeometry(k==='tower'?11:7,k==='tower'?9:7),poolMat);o.rotation.x=-Math.PI/2;o.position.set(x,.09,z+.9);o.renderOrder=2;B.g.add(o);POOLS.add(o);}}
    /* solid to everybody outside: the ground floor's walls and furniture, and the garden */
    const rot=B.g.rotation.y,R=([x0,x1,z0,z1,low])=>{const[x,z]=toWorld(B,(x0+x1)/2,(z0+z1)/2);low?addRect(x,z,(x1-x0)/2,(z1-z0)/2,rot,B.y-3,B.y+HOPOVER+.05):addRect(x,z,(x1-x0)/2,(z1-z0)/2,rot);};B.levels[0].rects.forEach(R);HX.solid.forEach(R);
    {const z=B.levels[0].zones.reduce((a,q)=>[Math.min(a[0],q[0]),Math.max(a[1],q[1]),Math.min(a[2],q[2]),Math.max(a[3],q[3])],[9,-9,9,-9]),q=k==='tower'?[-11,11,-9,9]:z,[x,w]=toWorld(B,(q[0]+q[1])/2,(q[2]+q[3])/2);addRoof(x,w,(q[1]-q[0])/2,(q[3]-q[2])/2,rot);if(HX.drive){const d=HX.drive,[a,b]=toWorld(B,(d[0]+d[1])/2,(d[2]+d[3])/2);addRoof(a,b,(d[1]-d[0])/2+.2,(d[3]-d[2])/2+.3,rot);}}
    B.gate=HX.gate;B.in={type:'home',name:B.name,loc:null,home:B,x:B.x,z:B.z,ox:B.ox,oz:B.oz,rx:B.rx,rz:B.rz,y:B.y,fx:0,fz:0};{const f=B.levels[0].walls[0].h[0],[a,b]=toWorld(B,(f.a+f.b)/2,B.levels[0].walls[0].at+1.2);B.in.fx=a;B.in.fz=b;}
    gdMake(B,HX.gdoor);if(k==='tower')towerBits(B);else houseSign(B);if(k==='farm')farmLand(B);}
  HX.lamps=HX.solid=null;
  /* a drive is flat tarmac to ride on, and a balcony is a floor in the sky: both by way of the hooks in net.js */
  {const c0=courtAt;courtAt=(x,z)=>{const c=c0&&c0(x,z);if(c)return c;for(const B of HBLD){if(!B.flats||Math.abs(x-B.x)>(B.far||42)||Math.abs(z-B.z)>(B.far||42))continue;const[lx,lz]=toLocal(B,x,z);if(B.road){const y=B.road(lx,lz);if(y!==null)return{s:{y:B.y+y}};}for(const d of B.flats)if(lx>d[0]&&lx<d[1]&&lz>d[2]&&lz<d[3])return{s:{y:B.y-.01}};}return null;};}
  {const d0=deckAt,sb=HBLD.find(b=>b.steps);deckAt=(x,z,y)=>{if(sb&&Math.abs(x-sb.x)<50&&Math.abs(z-sb.z)<50){const[a,b]=toLocal(sb,x,z),q=sb.steps;if(a>q[0]&&a<q[1]&&b>=q[2]&&b<q[3])return sb.y+lerp(q[4],q[5],(b-q[2])/(q[3]-q[2]));}if(HM.cur&&HM.lv&&P.foot&&y!==undefined&&Math.abs(y-HM.y)<3&&Math.abs(x-FT.x)+Math.abs(z-FT.z)<1.5)return HM.y;return d0?d0(x,z,y):null;};}
  /* the Homes app: one more icon, drawn into the same panel as Crew and Style */
  APPS.push({id:'homes',name:'Homes',icon:ICON('#b5603c','<path d="M3 11l9-7 9 7M5.500 9.500V20h13V9.500M10 20v-6h4v6"/>')});
  {const oa=openApp;openApp=function(id,...a){oa(id,...a);if(id==='homes'){$('phC').hidden=true;$('phK').hidden=false;$('phK').scrollTop=0;HOWN.sig='';drawHomes();}};}
  /* if the whole purse is kept (purse.js), the loan is in there already */
  try{HM.purse=!!localStorage.getItem('lm-purse');}catch(_){}
  homeWord();
  /* you wake up at home, so that's the bit of Aldmoor to load first */
  const h=myHome(),b=h&&homeBay(h);if(b){P.pos.set(b.x,b.y??surfaceH(b.x,b.z),b.z);P.yaw=b.yaw;Object.assign(DRY,{x:b.x,z:b.z,yaw:b.yaw});}
}
/* Hawthorn Farm's yard: a big open barn with hay in it, a water trough, a stack of bales */
function farmYard(p){const x0=11.5,x1=22.5,z0=-13,z1=-2.6,h=4.2,C=new THREE.Color(0x7a3a2a),D=new THREE.Color(0x642e22),S=HX.solid;
  for(const[a,b,c,d]of[[x0,x0+.16,z0,z1],[x1-.16,x1,z0,z1],[x0,x1,z0,z0+.16],[x0,14.2,z1-.16,z1],[19.8,x1,z1-.16,z1]]){p.box(a,-.8,c,b,h,d,C);S.push([a,b,c,d]);}p.box(14.2,3.5,z1-.16,19.8,h,z1,C,true);
  for(let x=x0+.5;x<x1;x+=.55)if(x<14.1||x>19.8)p.box(x-.025,0,z1,x+.025,h,z1+.03,D);for(const x of[14.2,19.8])p.box(x-.12,0,z1-.2,x+.12,3.6,z1+.06,0xe6dcc6);p.box(14.1,3.45,z1-.2,19.9,3.65,z1+.06,0xe6dcc6,true);
  /* the rail for the sliding doors (gdoors.js) */
  p.box(11.3,3.56,z1+.05,22.7,3.64,z1+.19,0x24262a,true);HX.gdoor={x0:14.2,x1:19.8,z:z1+.13,h:3.5,c:D.getHex(),slide:1};
  gable(p,x0,z0,x1,z1,h,2.9,new THREE.Color(0x5a5f62),C,.2,0,.45);p.quad([x0,h-.02,z0],[x1,h-.02,z0],[x1,h+2.8,(z0+z1)/2],[x0,h+2.8,(z0+z1)/2],0x4a4038);p.quad([x0,h+2.8,(z0+z1)/2],[x1,h+2.8,(z0+z1)/2],[x1,h-.02,z1],[x0,h-.02,z1],0x4a4038);
  p.box(x0,-.7,z0,x1,.05,z1,0x7a6a50);for(const x of[14.2,19.8])for(const z of[-10,-6])p.box(x-.1,0,z-.1,x+.1,h+1,z+.1,0x5a4028);
  const bale=(x,y,z,r)=>{const g=new THREE.CylinderGeometry(.68,.68,1.25,16);p.geo(g,(C,X,Y,Z)=>C.setRGB(.74,.61,.30).multiplyScalar(.82+.3*vnoise(X*7+30,Y*9+Z*7)),new THREE.Matrix4().makeRotationZ(Math.PI/2).premultiply(new THREE.Matrix4().makeRotationY(r||0)).setPosition(x,y+.68,z));};
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)bale(12.8+i*1.35*.98,0+j*1.2,-11.9+j*.1);for(let i=0;i<2;i++)bale(12.9,0,-10.2+i*1.5,Math.PI/2);S.push([12,17.8,-12.8,-11.1],[12.1,13.7,-11.1,-7.9]);bale(24.6,0,2.2,.4);bale(24.7,0,4.0,.1);S.push([23.9,25.4,1.4,4.8]);
  p.box(20.6,0,-11.8,21.9,1.1,-9.6,0x8a6a48);S.push([20.6,21.9,-11.8,-9.6]);p.box(20.7,1.1,-11.6,21.8,1.5,-10.8,0xb8a27a);
  /* trough, churns */
  p.box(9.6,0,-2.0,11.2,.55,-1.3,0x8f8a7c);p.box(9.7,.50,-1.9,11.1,.52,-1.4,0x5a7f8c,true);S.push([9.6,11.2,-2.0,-1.3]);for(const x of[9.3,8.95])p.tube([x-.1,0,-.6],[x-.1,.62,-.6],.17,.12,12,0xaeb4b8,true);HX.lamps.push([17,3.3,-2.4]);}
/* its land: fenced paddocks with sheep and Highland cows in, and the tractor */
const HOPOVER=.26;   /* a running jump clears a fence: feet this far up when you get to it */
const HFIELDS=[['sheep',-37,-12,-19,6,11],['cow',-11,24,-46,-18,6],['sheep',-40,-13,-47,-21,9],['sheep',29,54,-28,5,10]];
function farmLand(B){const G=(x,z)=>groundH(x,z),L={sheep:[],cow:[]},p=new GB(),r=mulberry(808),W=(a,b)=>toWorld(B,a,b),C=0x7a6248;
  for(const[kind,x0,x1,z0,z1,n]of HFIELDS){
    /* keep the wood, the hedges and other people's sheep off it */
    for(let x=x0+4;x<x1;x+=7)for(let z=z0+4;z<z1;z+=7){const[a,b]=W(x,z);plotTake(a,b,5.5);}
    const E=[[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]];
    E.forEach(([a,b,c,d],e)=>{const l=Math.hypot(c-a,d-b),m=Math.round(l/2.6);let last=null;for(let i=0;i<=m;i++){const[x,z]=W(lerp(a,c,i/m),lerp(b,d,i/m)),y=G(x,z);if(nearRoad(x,z,1.5)||waterAt(x,z)!==null){last=null;continue;}const gate=e===2&&Math.abs(i-(m>>1))<1;
        p.box(x-B.x-.06,y-.5,z-B.z-.06,x-B.x+.06,y+(gate?1.35:1.15),z-B.z+.06,C);if(last)for(const h of gate||last[3]?[.35,.6,.85,1.1]:[.45,.78,1.08])p.tube([last[0]-B.x,last[1]+h,last[2]-B.z],[x-B.x,y+h,z-B.z],gate?.03:.035,.035,4,gate?0xb0aa98:C);
        if(last)addRect((x+last[0])/2,(z+last[2])/2,.1,Math.hypot(x-last[0],z-last[2])/2,Math.atan2(x-last[0],z-last[2]),Math.min(y,last[1])-3,Math.min(y,last[1])+HOPOVER);last=[x,y,z,gate];}});
    for(let k=0;k<n;k++){const[x,z]=W(lerp(x0+2.5,x1-2.5,r()),lerp(z0+2.5,z1-2.5,r()));if(nearRoad(x,z,4)||waterAt(x,z)!==null)continue;L[kind].push([x,G(x,z)-.02,z,r()*6.28,(kind==='cow'?.92:.88)+r()*.2]);addCirc(x,z,kind==='cow'?.75:.4);}}
  const g=B.land=new THREE.Group();scene.add(g);const f=new THREE.Mesh(p.build(),furnMat);f.position.set(B.x,0,B.z);f.castShadow=true;g.add(f);
  for(const k in L){const im=new THREE.InstancedMesh(k==='cow'?cowG:sheepG,k==='cow'?cowMat:sheepMat,L[k].length);im.frustumCulled=false;L[k].forEach((q,i)=>{_o.position.set(q[0],q[1],q[2]);_o.rotation.set(0,q[3],0);_o.scale.setScalar(q[4]);_o.updateMatrix();im.setMatrixAt(i,_o.matrix);});g.add(im);L[k].im=im;}
  HERDS.set('farm',L);   /* so they moo, and count for the wildlife book */
  {const t={mesh:new THREE.Group()};makeOwnCar(t,'tractor');if(t.pool)t.pool.visible=false;const[x,z]=W(19.6,2.4);t.mesh.position.set(x,B.y+.06,z);t.mesh.rotation.y=B.g.rotation.y+2.7;g.add(t.mesh);addRect(x,z,1.15,2.2,t.mesh.rotation.y);}}
/* the lifts and everything else that only the tower has */
function towerBits(B){
  B.sky=new THREE.MeshBasicMaterial({color:0xffe2b0});const g=B.g,top=B.top;
  {const q=new GB();q.box(-11.24,top+.10,-9.24,11.24,top+.22,9.24,0xffffff,true);q.box(-3.05,3.22,12.2,3.05,3.28,12.24,0xffffff,true);g.add(new THREE.Mesh(q.build(),B.sky));}
  {const q=new GB();for(const[x,y,z]of[[0,top+15,-2],[-11,top+1.4,-9],[11,top+1.4,-9]])q.cbox(x,y,z,.45,.45,.45,0xffffff,true);g.add(new THREE.Mesh(q.build(),avMat));}
  {const q=new GB();for(const[a,c,y]of B.rail){q.quad([a+.1,y+.12,11.2],[c-.1,y+.12,11.2],[c-.1,y+1.07,11.2],[a+.1,y+1.07,11.2],0xffffff);for(const x of[a+.06,c-.06])q.quad([x,y+.12,9.05],[x,y+.12,11.2],[x,y+1.07,11.2],[x,y+1.07,9.05],0xffffff);}B.railM=new THREE.MeshPhongMaterial({color:0x8fb4bc,specular:0xaaccdd,shininess:90,transparent:true,opacity:.30,depthWrite:false,side:THREE.DoubleSide});const m=new THREE.Mesh(q.build(),B.railM);m.renderOrder=3;g.add(m);}
  for(const[w,h,y,z,ry,x]of[[9.6,1.9,top+1.75,4.36,0,0],[9.6,1.9,top+1.75,-6.12,Math.PI,0]]){const s=signBoard('SKYLARK HOUSE','#ffd98a','#22343e',w,h,0,[]);s.position.set(x,y,z);s.rotation.y=ry;s.children[0].material.emissiveIntensity=.85;g.add(s);}
  {const s=signBoard('SKYLARK HOUSE','#ffd98a','#22343e',4.6,.7,0,[]);s.position.set(0,3.36,12.1);s.children[0].material.emissiveIntensity=.7;g.add(s);}
  /* shaft doors on every level that's a stop, with a number over each */
  const leaf=(()=>{const p=new GB();p.box(-.305,.02,-.02,.305,2.2,.02,0xb4b9be,true);p.box(-.29,.05,-.024,-.27,2.17,.024,0x8d9398,true);p.box(.27,.05,-.024,.29,2.17,.024,0x8d9398,true);return p.build();})(),steel=new THREE.MeshBasicMaterial({vertexColors:true,color:0xb4aea2});
  for(const c of LIFTS){c.scr=hCanvas(128,64);c.leaves=[];const sm=new THREE.MeshBasicMaterial({map:c.scr.t});
    B.levels.forEach((L,i)=>{const pr=[-1,1].map(s=>{const m=new THREE.Mesh(leaf,steel);m.position.set(c.cx+s*.3,0,LIFT.zd);L.inner.add(m);return{m,s};});c.leaves.push(pr);const q=new THREE.Mesh(new THREE.PlaneGeometry(.5,.25),sm);q.position.set(c.cx,2.42,LIFT.zd+.13);L.inner.add(q);
      const b=new THREE.Mesh(new THREE.BoxGeometry(.12,.2,.03),new THREE.MeshBasicMaterial({color:0xc9a45a}));b.position.set(c.cx+(c.i?-.95:.95),1.15,LIFT.zd+.13);L.inner.add(b);});
    /* the car */
    const b=new Room();c.g=new THREE.Group();g.add(c.g);b.st(12);b.quad([-1,.03,1.98],[1,.03,1.98],[1,.03,0],[-1,.03,0],0x6a5f52);b.st(5);b.quad([-1,2.45,0],[1,2.45,0],[1,2.45,1.98],[-1,2.45,1.98],0xe6e1d4);
    const wall=(a,e)=>{b.st(4);b.quad([a[0],0,a[1]],[e[0],0,e[1]],[e[0],1.0,e[1]],[a[0],1.0,a[1]],0x5a4632);b.st(9);b.quad([a[0],1.0,a[1]],[e[0],1.0,e[1]],[e[0],2.45,e[1]],[a[0],2.45,a[1]],0xb9ad98);};
    wall([-1,1.98],[-1,0]);wall([-1,0],[1,0]);wall([1,0],[1,1.98]);b.st(9);for(const s of[-1,1]){b.box(s<0?-1:.62,0,1.90,s<0?-.62:1,2.45,1.98,0xaeb3b8,true);b.tube([s*.93,.95,.2],[s*.93,.95,1.75],.02,.02,7,0xc9a45a);}b.box(-.62,2.2,1.90,.62,2.45,1.98,0xaeb3b8,true);b.tube([-.9,.95,.07],[.9,.95,.07],.02,.02,7,0xc9a45a);b.box(-.8,1.12,.012,.8,2.25,.02,0x9fb2ba);b.st(6);b.box(-.55,2.43,.5,.55,2.445,1.5,0xfff0d0,true);
    c.g.add(new THREE.Mesh(b.build(),homeMat({ch:2.45,lamps:[[0,2.2,1,1.3]],amb:0x7a7466,lamp:0xffeccc})));c.g.position.set(c.cx,0,LIFT.z0);
    /* the panel of buttons, on the right as you turn round */
    const pn=picMesh(c.g,canTex(256,640,(q,w,h)=>{q.fillStyle='#c4a765';q.fillRect(0,0,w,h);q.fillStyle='#a88b4c';q.fillRect(8,8,w-16,h-16);q.textAlign='center';q.textBaseline='middle';for(let i=0;i<=TOWER_FLOORS+1;i++){const n=i>TOWER_FLOORS?'P':i?String(i):'L',x=48+(i%4)*54,y=590-Math.floor(i/4)*70,stop=i===0||i===10||i>=TOWER_FLOORS;q.fillStyle=stop?'#fff3cf':'#6d5a32';q.beginPath();q.arc(x,y,23,0,7);q.fill();q.fillStyle=stop?'#3a2c12':'#c9b27a';q.font='800 24px Rubik, sans-serif';q.fillText(n,x,y+2);}q.fillStyle='#22343e';q.fillRect(28,24,w-56,64);q.fillStyle='#ffd98a';q.font='800 26px Rubik, sans-serif';q.fillText('SKYLARK HOUSE',w/2,58);}),.36,.9,.985,1.4,1.4,-Math.PI/2);pn.renderOrder=1;
    const sc=new THREE.Mesh(new THREE.PlaneGeometry(.44,.22),sm);sc.position.set(0,2.32,1.89);sc.rotation.y=Math.PI;c.g.add(sc);
    c.own=[-1,1].map(s=>{const m=new THREE.Mesh(leaf,steel);m.position.set(s*.3,0,1.94);c.g.add(m);return{m,s};});}
  /* for sale, or whose it is: a board beside each flat's door */
  for(const h of HOMES)if(h.b==='tower'){const L=B.levels[h.lv],q=L.spots.find(q=>q.k==='sale');h.pl=hCanvas(384,240);const m=new THREE.Mesh(new THREE.PlaneGeometry(.80,.50),new THREE.MeshBasicMaterial({map:h.pl.t}));m.position.set(q.x,1.55,-3.415);m.rotation.y=Math.PI;L.inner.add(m);h.pl.m=m;}
}
/* a house has an estate agent's board out front until it's sold, and a name by the gate once it is */
function houseSign(B){const h=HOMES.find(h=>h.b===B.k),[gx,gh]=B.gate||[0,0],[x,z,sr]=HX.sale||[gx+1.15,7.35,0],g=new THREE.Group();
  h.pl=hCanvas(384,300);const mt=new THREE.MeshLambertMaterial({map:h.pl.t,emissive:0xffffff,emissiveMap:h.pl.t,emissiveIntensity:.28}),p=new GB();p.box(-.05,-.8,-.05,.05,2.65,.05,0xe9e6dc);p.box(-.05,2.45,-.03,1.25,2.53,.03,0xe9e6dc,true);p.box(.07,1.45,-.02,1.23,2.37,.02,0x3a3630,true);g.add(new THREE.Mesh(p.build(),furnMat));
  for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.12,.875),mt);m.position.set(.65,1.91,s*.026);m.rotation.y=s>0?0:Math.PI;g.add(m);}
  g.position.set(x,0,z);g.rotation.y=sr;B.g.add(g);h.sign=g;h.at=[x+.3,z];{const[a,b]=toWorld(B,x,z);addCirc(a,b,.1);}
  h.nm=hCanvas(384,192);const q=new THREE.Mesh(new THREE.PlaneGeometry(.62,.31),new THREE.MeshLambertMaterial({map:h.nm.t,emissive:0xffffff,emissiveMap:h.nm.t,emissiveIntensity:.3}));q.position.set(...(HX.plate||[gx+.62,gh-.24,6.7+.15]).slice(0,3));if(HX.plate&&HX.plate[3])q.rotation.y=HX.plate[3];B.g.add(q);h.plate=q;}
/* names on the boards */
/* what the others have bought is remembered while they're away, so their place isn't put up for sale behind their back */
const MHOME={key:'lm-mhomes',m:{}};try{MHOME.m=JSON.parse(localStorage.getItem(MHOME.key)||'{}')||{};}catch(_){}
function mateHomes(name,own){const c=COOP.crew||'-',M=MHOME.m[c]||(MHOME.m[c]={}),l=[...own].sort(),k=l.join();if((M[name]||[]).join()===k)return;if(l.length)M[name]=l;else delete M[name];try{localStorage.setItem(MHOME.key,JSON.stringify(MHOME.m));}catch(_){}}
const homeAway=h=>{const M=MHOME.m[COOP.crew||'-'];if(!M)return[];const on=new Set([...COOP.peers.values()].filter(s=>s.$).map(s=>s.name));return Object.keys(M).filter(n=>n!==COOP.name&&!on.has(n)&&M[n].includes(h.k));};
const homeOwners=h=>[...(HOWN.own.has(h.k)?[COOP.name||'You']:[]),...[...COOP.peers.values()].filter(s=>s.$&&s.$.own.has(h.k)).map(s=>s.name),...homeAway(h)];
const homeMine=h=>HOWN.own.has(h.k),homeOurs=h=>homeMine(h)||[...COOP.peers.values()].some(s=>s.$&&s.$.own.has(h.k))||homeAway(h).length>0;
function paintBoards(){for(const h of HOMES){const own=homeOwners(h),hid=own.length>0&&swOff(swName(h)),sig=own.join('|')+HOWN.walls[h.k]+hid;if(h.sig===sig||!h.pl)continue;h.sig=sig;const who=own.join(' & '),R='Rubik, sans-serif';
    {const{c,g,t}=h.pl,w=c.width,H=c.height;g.textAlign='center';g.textBaseline='middle';if(h.sign)h.sign.visible=!own.length;
      if(!own.length){g.fillStyle='#f4efe2';g.fillRect(0,0,w,H);g.fillStyle=h.nv?'#7a2434':h.dm?'#2f6fb0':h.tt?'#1d6f74':h.land?'#8e1f22':'#b5402c';g.fillRect(0,0,w,H*.36);g.fillStyle='#fff';hFit(g,'FOR SALE',w-40,64,'900 #px '+R);g.fillText('FOR SALE',w/2,H*.19);g.fillStyle='#22262e';hFit(g,h.name,w-30,34,'800 #px '+R);g.fillText(h.name.split(',')[0],w/2,H*.52);g.fillStyle='#b5402c';g.font='900 58px '+R;g.fillText('£'+h.price.toLocaleString('en-GB'),w/2,H*.75);g.fillStyle='#5a5a5a';g.font='600 19px '+R;g.fillText((h.nv?'Norvale':h.dm?'Dalmalio':h.tt?'Tortanya':h.land?LANDS[h.land].name:'Aldmoor')+' Homes · walk in, it\'s open',w/2,H*.92);}
      else if(h.pl.m&&(h.pl.m.visible=!hid,false));else if(!h.sign){g.fillStyle='#22343e';g.fillRect(0,0,w,H);g.strokeStyle='#ffd98a';g.lineWidth=6;g.strokeRect(12,12,w-24,H-24);g.fillStyle='#ffd98a';hFit(g,who,w-60,64,'900 #px '+R);g.fillText(who,w/2,H*.45);g.font='600 26px '+R;g.fillText(h.name.split(',')[0],w/2,H*.74);}
      t.needsUpdate=true;}
    if(h.nm){const{c,g,t}=h.nm,w=c.width,H=c.height;h.plate.visible=!hid;g.fillStyle=own.length?'#22343e':'#4a4438';g.fillRect(0,0,w,H);g.strokeStyle='#e6dcc0';g.lineWidth=5;g.strokeRect(9,9,w-18,H-18);g.fillStyle='#f4ecd4';g.textAlign='center';g.textBaseline='middle';hFit(g,h.name,w-50,46,'700 #px Georgia, serif');g.fillText(h.name,w/2,own.length?H*.34:H*.52);if(own.length){g.fillStyle='#ffd98a';hFit(g,who,w-60,50,'900 #px '+R);g.fillText(who,w/2,H*.70);}t.needsUpdate=true;}}}
function paintWalls(){for(const B of HBLD)for(const L of B.levels){const h=L.home;if(!h||!L.wall)continue;let i=HOWN.own.has(h.k)?HOWN.walls[h.k]:undefined;if(i===undefined&&!HOWN.own.has(h.k))for(const s of COOP.peers.values())if(s.$&&s.$.own.has(h.k)){i=s.$.walls[HOMES.indexOf(h)];break;}L.wall.value.set(HWALLS[i??h.wall][1]);}}

/* ================= 3. living there ================= */
/* where a bike goes: the shed of a house, or a bay beside the tower. Two riders don't get the same spot */
function homeBay(h){const B=hbOf(h);if(!B)return null;const n=((P.room||1)-1)%4;if(B.k==='tower')return cpkBay(B,h,n);const yaw=B.by??Math.atan2(-B.ox,-B.oz);let x,z;
  if(B.shed)[x,z]=toWorld(B,(B.shed[0]+B.shed[1])/2+(n%2?.95:-.95),B.shed[2]+2.9);else if(B.court){const v=B.court,u=v.sd*(12.2+n*2.1),w=.9;x=v.x+v.oz*u+v.ox*w;z=v.z-v.ox*u+v.oz*w;}else{x=B.front.x;z=B.front.z;}
  return{x,z,yaw};}
/* called at the end of toHotel(): if somewhere else is home, that's where you end up */
function homeStart(h0){const h=h0||myHome(),B=h&&hbOf(h);if(!B)return false;if(B.dm&&!B.g)return dmWait(B.k,homeBay(h),()=>homeStart(h));const b=homeBay(h),li=B.k==='tower'?h.lv:B.levels.findIndex(L=>L.start),L=B.levels[li],[sx,sz,sy]=L.start;
  P.pos.set(b.x,b.y??surfaceH(b.x,b.z),b.z);P.yaw=b.yaw;Object.assign(DRY,{x:b.x,z:b.z,yaw:b.yaw,nx:b.x,nz:b.z,nyaw:b.yaw,t:.7});
  const k=((P.room||1)-1)%2;[FT.x,FT.z]=toWorld(B,sx,sz+(k?.7:0));FT.y=B.y+L.y;FT.yaw=sy+B.g.rotation.y;FT.pitch=-.05;FT.stair=FT.lx=FT.lz=undefined;
  Object.assign(HM,{cur:B,lv:li,st:0,car:-1,bal:false,y:FT.y,wx:FT.x,wz:FT.z});B.in.y=FT.y;P.inside=B.in;lookYaw=lookPitch=0;trafficFill=true;
  /* a lift waiting outside, unless somebody's using it */
  if(B.lifts&&liftIdle(LIFTS[0])&&LIFTS[0].t!==li&&!inLift(0))sendLift(LIFTS[0],li,999);
  return true;}
/* home's in Norvale: then that's where being stuck there takes you, not the depot in Varnholt */
const homeAbroad=()=>{const h=myHome();return!!(h&&h.nv&&hbOf(h));};
function homeWord(){const h=myHome(),b=$('toHotel');if(b)b.textContent=h?'Stuck? Back home':'Stuck? Back to the hotel';}
const homeNick=()=>{const h=myHome();return h?h.name.split(',')[0].replace(/^The top/,'the top'):'';};

/* ---- the lifts. Everyone works out where a car is from the last trip anybody sent it on ---- */
const liftTime=c=>1.4+Math.abs(LFLOOR(c.t)-LFLOOR(c.f))*.27,LFLOOR=li=>[0,10,TOWER_FLOORS,-1][li];
const liftIdle=c=>c.f===c.t||c.el>LIFT.shut+liftTime(c)+LIFT.open;
const liftHome=c=>c.f===c.t||c.el>LIFT.shut+liftTime(c);          /* standing at c.t, doors opening or open */
const liftOpen=c=>{if(c.f===c.t)return 1;if(c.el<LIFT.shut)return 1-c.el/LIFT.shut;return clamp((c.el-LIFT.shut-liftTime(c))/LIFT.open,0,1);};
const liftAt=c=>{const u=c.f===c.t?1:clamp((c.el-LIFT.shut)/liftTime(c),0,1);return u*u*u*(u*(u*6-15)+10);};
const liftY=(B,c)=>lerp(B.levels[c.f].y,B.levels[c.t].y,liftAt(c));
const liftLv=c=>c.f===c.t?c.t:c.el<LIFT.shut?c.f:liftHome(c)?c.t:-1;      /* which level its doors are on, -1 on the way */
function sendLift(c,li,el){c.f=liftHome(c)?c.t:c.f;c.t=li;c.n=Math.min(1e9,c.n+1);c.el=el||0;c.rang=!!el;}
/* is anybody standing in it? */
const inLift=i=>HM.car===i||[...COOP.peers.values()].some(s=>s.$&&s.$.car===i&&s.foot);
function callLift(li){if(LIFTS.some(c=>c.t===li&&!liftIdle(c))){toast('It\'s on its way');return;}const c=LIFTS.find(c=>liftIdle(c)&&!inLift(c.i)&&c.t!==li);if(!c){toast('Both lifts are busy');return;}sendLift(c,li);sfx('indicator-tick',.8);}
function liftDing(up){if(!audio||W.mute)return;try{const ac=audio.ac,t=ac.currentTime;(up?[988,1319]:[1319,988]).forEach((f,i)=>{for(const[k,v]of[[1,.16],[2.76,.04]]){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f*k;g.gain.setValueAtTime(0,t+i*.22);g.gain.linearRampToValueAtTime(v,t+i*.22+.008);g.gain.exponentialRampToValueAtTime(.0004,t+i*.22+1.1/k);o.connect(g);g.connect(audio.sfxBus);o.start(t+i*.22);o.stop(t+i*.22+1.2);}});}catch(_){}}
let _hum=null;function liftHum(on){if(!audio)return;if(!_hum){if(!on)return;const ac=audio.ac,o=ac.createOscillator(),q=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=58;q.type='triangle';q.frequency.value=87;f.type='lowpass';f.frequency.value=170;g.gain.value=0;o.connect(f);q.connect(f);f.connect(g);g.connect(audio.sfxBus);o.start();q.start();_hum={g,o};}_hum.g.gain.setTargetAtTime(on?.11:0,audio.ac.currentTime,.25);}

/* ---- walking about indoors. Upstairs nothing at street level can touch you, so this takes over from collideWorld ---- */
function homeLeave(){HM.cur=null;HM.lv=0;HM.st=0;HM.car=-1;HM.bal=false;}
/* push a point out of a list of boxes */
function hPush(l,x,z,R){for(let k=0;k<2;k++)for(const[x0,x1,z0,z1]of l){if(x>x0-R&&x<x1+R&&z>z0-R&&z<z1+R){const a=x-(x0-R),b=(x1+R)-x,c=z-(z0-R),d=(z1+R)-z,m=Math.min(a,b,c,d);if(m===a)x=x0-R;else if(m===b)x=x1+R;else if(m===c)z=z0-R;else z=z1+R;}}return[x,z];}
/* the shut doors on a level, and lift doors with no lift behind them */
function hShut(B,li){const l=[];for(const d of HDRS)if(d.B===B&&d.lv===li&&doorShut(d))l.push(d.ax==='x'?[d.a,d.b,d.at-.05,d.at+.05]:[d.at-.05,d.at+.05,d.a,d.b]);
  if(B.lifts)for(const c of LIFTS)if(!(liftLv(c)===li&&liftOpen(c)>.72))l.push([c.cx-LIFT.hw,c.cx+LIFT.hw,LIFT.zd-.1,LIFT.zd+.1]);return l;}
function homeWalk(x,z,px,pz){const R=.35;
  let B=HM.cur;if(B&&Math.hypot(px-HM.wx,pz-HM.wz)>1.5){homeLeave();B=null;}      /* something else has moved you */
  if(!B){const c=collideWorld(x,z,R,FT.y===undefined?FT.y:FT.y+(FT.hop||0));x=c.x;z=c.z;
    if(AB.foot<0)for(const b of HBLD){if(Math.abs(b.x-x)>(b.reach||24)||Math.abs(b.z-z)>(b.reach||24)||Math.abs((FT.y??b.y)-b.y)>2.5)continue;let[lx,lz]=toLocal(b,x,z);const[a,q]=hPush(hShut(b,0),lx,lz,R);if(a!==lx||q!==lz){lx=a;lz=q;[x,z]=toWorld(b,lx,lz);}
      if(b.levels[0].ok(lx,lz)){HM.cur=b;HM.lv=0;HM.st=0;HM.car=-1;HM.bal=false;HM.y=b.y+b.levels[0].y;}}
    if(AB.foot<0)cpkEnter(x,z);
    HM.wx=x;HM.wz=z;return{x,z};}
  const S=B.stairs;let[lx,lz]=toLocal(B,x,z);const[ox,oz]=toLocal(B,px,pz);
  /* stairs: on at either end, off at either end */
  if(HM.st){if(lz>=S.z0){HM.st=0;HM.lv=0;}else if(lz<=S.z1){HM.st=0;HM.lv=1;}else{lx=clamp(lx,S.x0+.26,S.x1-.26);return hDone(B,lx,lz,B.y+lerp(S.ya,S.yb,(S.z0-lz)/(S.z0-S.z1)));}}
  if(S&&lx>S.x0&&lx<S.x1&&lz<S.z0&&lz>S.z1&&(HM.lv?oz<=S.z1+.01:oz>=S.z0-.01||S.shut&&lz>S.z0-.42&&(ox<=S.x0||ox>=S.x1)/* on to the bottom step from beside it */)){HM.st=1;return hDone(B,clamp(lx,S.x0+.26,S.x1-.26),lz,B.y+lerp(S.ya,S.yb,(S.z0-lz)/(S.z0-S.z1)));}
  const L=B.levels[HM.lv];[lx,lz]=hPush(L.rects.concat(hShut(B,HM.lv)),lx,lz,R);
  if(B.lifts){const c=LIFTS.find(c=>Math.abs(lx-c.cx)<1.04&&lz<LIFT.zd);HM.car=c?c.i:-1;if(c){lx=clamp(lx,c.cx-1+.3,c.cx+1-.3);lz=Math.max(lz,LIFT.z0+.38);}}
  /* wherever that ended up has to be floor: if it isn't, stay where you were. Downstairs you can walk out of the door */
  const hole=S&&HM.lv&&lx>S.x0&&lx<S.x1&&lz>S.z1&&lz<S.z0;
  if(hole||!L.ok(lx,lz)){if((!HM.lv||HM.lv===3)&&HM.car<0){homeLeave();const c=collideWorld(...toWorld(B,lx,lz),R,FT.y===undefined?FT.y:FT.y+(FT.hop||0));HM.wx=c.x;HM.wz=c.z;return{x:c.x,z:c.z};}lx=ox;lz=oz;if(!L.ok(lx,lz)&&L.start){lx=L.start[0];lz=L.start[1];}}
  HM.bal=typeof L.bal==='function'?L.bal(lx,lz):!!L.bal&&lz>L.bal;return hDone(B,lx,lz,B.y+L.y);}
function hDone(B,lx,lz,y){const[x,z]=toWorld(B,lx,lz);HM.wx=x;HM.wz=z;HM.y=y;return{x,z};}
/* the building you're in, for P.inside: its floor is wherever yours is. On a balcony you're outdoors */
function homeAt(){const B=HM.cur;if(!B)return null;if(Math.hypot(FT.x-HM.wx,FT.z-HM.wz)>1.5){homeLeave();return null;}
  if(HM.car>=0){const c=LIFTS[HM.car];HM.y=B.y+liftY(B,c);FT.y=HM.y;}B.in.y=HM.y;return HM.bal?null:B.in;}

/* ---- what E does ---- */
function homeSpot(){if(!P.foot)return null;const B=HM.cur,fx=-Math.sin(FT.yaw),fz=-Math.cos(FT.yaw);
  if(!B){for(const h of HOMES)if(h.at&&!homeOwners(h).length){const b=hbOf(h),[x,z]=toWorld(b,...h.at);if(Math.hypot(x-FT.x,z-FT.z)<2.3)return{k:'sale',h};}}
  let best=null,bs=9;const see=(b,k,x,z,r,o)=>{const[lx,lz]=toLocal(b,FT.x,FT.z),dx=x-lx,dz=z-lz,d=Math.hypot(dx,dz);if(d>r)return;const u=fx*b.rx+fz*b.rz,v=fx*b.ox+fz*b.oz,f=d>.05?(dx*u+dz*v)/d:1;if(f<.15&&d>.45)return;const q=d-f*.8;if(q<bs){bs=q;best={k,...o};}};
  if(!B){for(const d of HDRS)if(!d.lv&&Math.abs(d.B.x-FT.x)<(d.out||20)&&Math.abs(d.B.z-FT.z)<(d.out||20))see(d.B,'door',d.x,d.z,1.5,{d});return best;}
  if(HM.st)return null;const L=B.levels[HM.lv],h=L.home||null;for(const q of L.radios||[])see(B,'radio',q.x,q.z,1.25,{q});
  for(const q of L.sw||[])see(B,'light',q.x,q.z,.95,{q});for(const q of L.fires||[])see(B,'light',q.x,q.z,1.7,{q:{key:q.key,fire:1}});
  if(HM.car>=0)return liftIdle(LIFTS[HM.car])?{k:'panel'}:{k:'ride'};hpSee(B,L,h,see);if(B.nv||B.dmx){nvSees(B,L,see);return best||nvArea(B,L);}
  for(const d of HDRS)if(d.B===B&&d.lv===HM.lv)see(B,'door',d.x,d.z,1.3,{d});
  washSee(B,see);
  for(const d of DRAPES)if(d.B===B&&d.lv===HM.lv)see(B,'drape',d.x,d.z,d.sh?1.8:1.45,{d});
  for(const s of SINKS)if(s.B===B&&s.lv===HM.lv)see(B,'sink',s.x,s.z,1.0,{s});
  if(B.lifts)for(const c of LIFTS)if(!(liftLv(c)===HM.lv))see(B,'call',c.cx,LIFT.zd,1.6,{});
  for(const s of L.nv||[])if(!s.on||s.on())see(B,'nv',s.x,s.z,s.r,{nv:s});   /* a shop downstairs: clockshop.js */
  for(const s of L.spots||[]){if(s.k==='bed'&&!homeOurs(h)){see(B,'nobed',s.x,s.z,s.r,{h});continue;}if(s.k==='kettle'&&!homeOurs(h)||s.k==='sale'&&homeMine(h)||s.k==='wardrobe'&&(!homeOurs(h)||typeof openStyle!=='function'))continue;see(B,s.k,s.x,s.z,s.r,{h});}
  return best;}
function homePrompt(){const s=HM.spot;if(!s)return'';const h=s.h;
  switch(s.k){case'radio':return hrSay(s.q);case'light':return swSay(s.q);case'nv':return nvPrompt(s);case'door':return'E: '+(doorShut(s.d)?'Open ':'Shut ')+s.d.n;case'panel':return'E: Choose a floor';case'drape':return s.d.bl?'E: '+(drapeShut(s.d)?'Roll up':'Let down')+' the blind':'E: '+(drapeShut(s.d)?'Open':s.d.sh?'Close':'Draw')+(s.d.sh?' the shutters':' the curtains');case'wash':return washPrompt(s.w,s.act);case'sink':return s.s.on?'E: Turn the tap off':'E: Turn the tap on';case'nobed':return'Buy the place and this bed\'s yours';case'call':return'E: Call the lift';case'bed':return bedSay(h);case'kettle':return'E: Put the kettle on';case'wardrobe':return'E: Open the wardrobe';
    case'keys':return homeMine(h)?'E: Keys and paint':'E: Ask about buying '+h.name.split(',')[0];case'sale':return'E: '+h.name.split(',')[0]+', for sale at £'+h.price.toLocaleString('en-GB');case'concierge':return'E: Talk to the concierge';}return'';}
function homeUse(){const s=homeSpot();if(!s)return!!HM.cur;const h=s.h;if(s.k==='nv'){s.nv.f();return true;}if(s.k==='radio'){hrUse(s.q);return true;}if(s.k==='light'){swUse(s.q);return true;}if(s.k==='sink'){s.s.on=s.s.m.visible=!s.s.on;const[x,z]=toWorld(s.s.B,s.s.x,s.s.z);sfxAt('indicator-tick',.7,x,FT.y+1,z);return true;}
  if(s.k==='door'){const d=s.d;if(d.nh)d.nh==='dm'?dmFlip(0,d):nvFlip(0,d.i);else{HM.dn=Math.min(1e9,HM.dn+1);HM.mask=hFlip(HM.mask,d.i);}const[x,z]=toWorld(d.B,d.x,d.z);sfxAt('step-wood',1.2,x,FT.y+1,z);}
  else if(s.k==='panel')liftMenu();else if(s.k==='call')callLift(HM.lv);else if(s.k==='drape'){drapeFlip(s.d);const[x,z]=toWorld(s.d.B,s.d.x,s.d.z);sfxAt('curtain',.9,x,FT.y+1,z);}else if(s.k==='wash')washUse(s.w,s.act);else if(s.k==='nobed')return true;else if(s.k==='bed')bedUse(h);else if(s.k==='kettle')brewMenu();else if(s.k==='wardrobe')openStyle('wardrobe');
  else if(s.k==='keys')homeMine(h)?keysMenu(h):buyHome(h);else if(s.k==='sale')buyHome(h);
  else if(s.k==='concierge')openMenu('Skylark House',[...HOMES.filter(h=>h.b==='tower').map(h=>({label:h.name.split(',')[0]+(homeMine(h)?', all yours':''),sub:h.about,price:homeMine(h)?'Yours':'£'+h.price.toLocaleString('en-GB'),off:homeMine(h),why:'You\'ve got the keys already. Lift\'s behind you',act:()=>buyHome(h)})),{label:'Just looking, thanks',sub:'The flats for sale are open. Take either lift',act:closeBoard}]);
  return true;}
function liftMenu(){const c=LIFTS[HM.car],here=c.t,go=li=>()=>{closeBoard();if(HM.car<0||!liftIdle(LIFTS[HM.car]))return;sendLift(LIFTS[HM.car],li);sfx('indicator-tick',.8);};
  const who=h=>{const o=homeOwners(h);return o.length?o.join(' & '):'For sale, £'+h.price.toLocaleString('en-GB');};
  openMenu('Which floor?',[[2,'Floor '+TOWER_FLOORS,'The top flat · '+who(homeOf('flat24'))],[1,'Floor 10','Flat 10A · '+who(homeOf('flat10'))],[0,'Lobby','Way out, post boxes and the concierge'],[3,'Car park','Under the building, with a ramp up to the street']].map(([li,l,sub])=>({label:l,sub,off:li===here||!!cpkBar(here,li),why:li===here?'You\'re on it':cpkBar(here,li),price:li===here?'Here':'',act:go(li)})));}
function brewMenu(){const mk=(l,sub,snd)=>({label:l,sub,price:'Free',act:()=>{closeBoard();P.warm=100;sfx(snd,.6);toast('That\'s better',l.toLowerCase()+' in your favourite mug');}});openMenu('Kettle\'s on',[mk('Tea','Strong enough to stand a spoon in','phone-pop'),mk('Coffee','From the good tin','espresso'),mk('Hot chocolate','You\'ve earned it','phone-pop')]);}

/* ---- buying, and what comes after ---- */
const HDEP=.25,homeDep=h=>Math.ceil(h.price*HDEP/50)*50,homeOwe=h=>Math.round((h.price-homeDep(h))*LOAN_FEE);
function buyHome(h){const pr='£'+h.price.toLocaleString('en-GB'),dep=homeDep(h),owe=homeOwe(h),short=n=>'You\'re £'+Math.ceil(n-P.cash).toLocaleString('en-GB')+' short';
  const done=(pay,loan)=>()=>{P.cash-=pay;ledger((loan?'Deposit on ':'Bought ')+h.name.split(',')[0],-pay);if(loan){P.loan+=owe;HOWN.owe=P.loan;}HOWN.own.add(h.k);if(HOWN.walls[h.k]===undefined)HOWN.walls[h.k]=h.wall;saveHomes();homesChanged();sfx('delivery-done',.7);
    note('Bank','£'+pay.toLocaleString('en-GB')+' · '+h.name.split(',')[0]+(loan?', and £'+owe.toLocaleString('en-GB')+' to pay back':''));if(!told('home'))tell('dispatch',['Did I hear right, you\'ve bought '+h.name+'? Look at you.','Sleep there, put the kettle on, paint the walls. If you make it your home, that\'s where you\'ll wake up, and where Recovery will drop you.']);
    openMenu('It\'s yours. Make it your home?',[{label:'Yes, this is home now',sub:'You\'ll wake up here next time',act:()=>{closeBoard();setHome(h);}},{label:'Not yet',sub:'You can change your mind by the front door',act:closeBoard}]);};
  openMenu(h.name,[{label:'Buy it outright',sub:h.about,price:pr,off:P.cash<h.price,why:short(h.price),act:done(h.price,false)},
    {label:'Pay a deposit',sub:'Aldmoor Bank lends the rest. £'+owe.toLocaleString('en-GB')+' to pay back, a quarter of each delivery at a time',price:'£'+dep.toLocaleString('en-GB'),off:P.loan>0||P.cash<dep,why:P.loan>0?'The bank would like its other loan back first':short(dep),act:done(dep,true)},
    {label:'Have a look round first',sub:'It\'s open. Walk in, nobody minds',act:closeBoard}]);}
function setHome(h){HOWN.home=h?h.k:'';if(h&&NVIN.pick){NVIN.pick='';try{localStorage.removeItem('lm-inn');}catch(_){}}saveHomes();homesChanged();note('Homes',h?h.name.split(',')[0]+' is home now':NVIN.pick?'You\'ll wake up at '+innName():'You\'ll wake up at the Lantern again');}
function keysMenu(h){const here=HOWN.home===h.k;openMenu(h.name,[here?{label:'Go back to starting at '+innName(),sub:'It stays yours either way',act:()=>{closeBoard();setHome(null);}}:{label:'Make this your home',sub:'You\'ll wake up here, and Recovery will bring you here',act:()=>{closeBoard();setHome(h);}},
    {label:swOff(swName(h))?'Put your name back up':'Take the name sign down',sub:swOff(swName(h))?'The sign by the door, for everybody riding past':'The sign by the door goes. The house is still yours',act:()=>{closeBoard();swFlip(swName(h));toast(swOff(swName(h))?'Sign\'s in the drawer':'Sign\'s back up',h.name.split(',')[0]);}},
    ...thGoodsRow(h),{label:'Paint the walls',sub:'It\'s '+HWALLS[HOWN.walls[h.k]??h.wall][0].toLowerCase()+' at the moment',price:'£20',act:()=>openMenu('What colour?',HWALLS.map(([n,c],i)=>({label:n,sub:i===(HOWN.walls[h.k]??h.wall)?'That\'s what it is now':'',pic:'#'+c.toString(16).padStart(6,'0'),off:i===(HOWN.walls[h.k]??h.wall)||P.cash<20,why:P.cash<20?'Not enough cash':'That\'s what it is now',act:()=>{P.cash-=20;ledger('Paint, '+n.toLowerCase(),-20);HOWN.walls[h.k]=i;saveHomes();closeBoard();blackout(()=>{paintWalls();note('Bank','£20 · '+n+' paint');});}})))},
    {label:'Leave it as it is',sub:'',act:closeBoard}]);}
/* boards, walls, the map and the pause button, after anything changes hands */
function homesChanged(){paintBoards();paintWalls();homeWord();_plc=null;$('phNear').innerHTML='';$('fmKeys').innerHTML='';if(typeof _gpk!=='undefined')_gpk='';HOWN.sig='';}
/* the map's entries: called from placeList() in places.js */
function homePlaces(add,way){for(const h of HOMES){const B=hbOf(h);if(!B||yvHid(h))continue;const m=homeMine(h),here=HOWN.home===h.k,o=homeOwners(h);if(h.b==='tower'&&!here&&(h.k==='flat10'?true:HOWN.home==='flat10'))continue;
    const n=here?'Home: '+h.name:h.b==='tower'?'Skylark House':h.name+(o.length?'':', for sale');add(here?'myhome':'home',n+(h.b==='tower'?' · car park':''),B.x,B.z,way(n,'home',B.front.x,B.front.z,B.y),here?['home','myhome']:['home']);}}
/* the Homes app */
function drawHomes(){const el=$('phK'),sig=JSON.stringify([[...HOWN.own],HOWN.home,HOWN.walls,Math.round(P.loan),P.loan>0?Math.floor(P.cash):0,HOMES.map(h=>[homeOwners(h),Math.round(Math.hypot(hbOf(h)?.x-bodyX(),hbOf(h)?.z-bodyZ())/100)])]);if(sig===HOWN.sig)return;HOWN.sig=sig;const top=el.scrollTop;
  const mk=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined)e.textContent=s;return e;},btn=(s,f)=>{const b=mk('button','tog wide',s);b.type='button';b.onclick=e=>{e.stopPropagation();f();HOWN.sig='';drawHomes();};return b;};
  el.innerHTML=BACK;const list=HOMES.filter(h=>hbOf(h)&&!yvHid(h)).sort((a,b)=>(HOWN.home===b.k)-(HOWN.home===a.k)||homeMine(b)-homeMine(a)||a.price-b.price);
  for(const h of list){const B=hbOf(h),c=mk('div','c'),mine=homeMine(h),o=homeOwners(h).filter(n=>n!==(COOP.name||'You'));c.append(mk('div','h',HOWN.home===h.k?'HOME':mine?'YOURS':h.where.toUpperCase()));const r=mk('div','row');r.append(mk('b','',h.name),mk('span','dim',mine?'':'£'+h.price.toLocaleString('en-GB')));c.append(r,mk('div','dim',mine?h.where:h.about));if(o.length)c.append(mk('div','dim',o.join(' & ')+' lives here'));
    const q=mk('div','row');q.style.marginTop='6px';q.append(btn('Take me there',()=>{const n=h.name;setWay({name:n,type:'home',x:B.front.x,z:B.front.z,y:B.y});note('GPS','Set for '+n);}));if(h.b==='tower'&&cpkMay())q.append(btn('Car park',cpkWay));if(mine&&HOWN.home!==h.k)q.append(btn('Make it home',()=>setHome(h)));c.append(q);el.append(c);}
  if(P.loan>0&&HOWN.owe>0){const c=mk('div','c');c.append(mk('div','h','STILL TO PAY'),mk('div','','£'+Math.ceil(P.loan).toLocaleString('en-GB')+', a quarter of each delivery at a time'));const n=Math.ceil(P.loan),ok=P.cash>=n,b=mk('button','tog wide',ok?'Pay it all off now':'You need £'+Math.ceil(n-P.cash).toLocaleString('en-GB')+' more to pay it all off');b.type='button';b.disabled=!ok;b.style.marginTop='8px';if(!ok)b.style.opacity=.55;b.onclick=()=>{if(loanPay(true)){HOWN.owe=0;saveHomes();HOWN.sig='';drawHomes();}};c.append(b);el.append(c);}
  el.append(mk('div','dim','Buy at the board outside, or ask the concierge at Skylark House.'));el.lastChild.style.padding='4px 14px 12px';el.scrollTop=top;}

/* ---- with a mate: what you own, your walls, every door, both lifts, and which lift you're standing in. Homes are always open to your crew ---- */
/* the first 6 homes and the first 30 of each switch go where they always have; anything past that goes in [11..14], which an older copy of the
   game never looks at (and one that doesn't send them changes nothing up there) */
const HLO=2**30;
function homeState(){let o=0,q=0;HOMES.forEach((h,i)=>{if(HOWN.own.has(h.k))i<6?o|=1<<i:q+=2**(i-6);});const lo=m=>m%HLO,hi=m=>Math.floor(m/HLO);const w=HOMES.map(h=>HOWN.own.has(h.k)?HOWN.walls[h.k]??h.wall:0);while(w.length&&!w[w.length-1])w.pop();      /* only your own walls matter to anybody, and noughts at the end needn't be said */
  return[o,w,HM.dn,lo(HM.mask),...LIFTS.map(c=>[c.n,c.f,c.t,Math.round(Math.min(c.el,99)*10)]),P.foot&&HM.cur?HM.car:-1,DRP.n,lo(DRP.mask),WSH.n,lo(WSH.mask),q,hi(HM.mask),hi(DRP.mask),hi(WSH.mask)];}
function homeHeard(a){if(!Array.isArray(a))return null;const it=(v,m)=>Math.floor(num(v,0,m,0)),o=it(a[0],63)+it(a[11],2**30)*64,up=(k,mine)=>typeof a[k]==='number'?it(a[k],2**22-1)*HLO:Math.floor(mine/HLO)*HLO,w=Array.isArray(a[1])?a[1]:[],s={own:new Set(HOMES.filter((h,i)=>hBit(o,i)).map(h=>h.k)),walls:HOMES.map((h,i)=>it(w[i],HWALLS.length-1)),car:a[6]===0||a[6]===1?a[6]:-1};
  const n=it(a[2],1e9),m=it(a[3],HLO-1)+up(12,HM.mask);if(n>HM.dn||n===HM.dn&&m>HM.mask){HM.dn=n;HM.mask=m;}
  {const n=it(a[7],1e9),m=it(a[8],HLO-1)+up(13,DRP.mask);if(n>DRP.n||n===DRP.n&&m>DRP.mask){DRP.n=n;DRP.mask=m;}}
  {const n=it(a[9],1e9),m=it(a[10],HLO-1)+up(14,WSH.mask);if(n>WSH.n||n===WSH.n&&m>WSH.mask){WSH.n=n;WSH.mask=m;}}
  LIFTS.forEach((c,i)=>{const l=a[4+i];if(!Array.isArray(l))return;const n=it(l[0],1e9),f=it(l[1],3),t=it(l[2],3),el=num(l[3],0,990,0)/10;if(n>c.n||n===c.n&&f*4+t>c.f*4+c.t){c.n=n;c.f=f;c.t=t;c.el=el;c.rang=el>20;}else if(n===c.n&&f===c.f&&t===c.t&&el>c.el&&el-c.el>.35)c.el=el;});
  return s;}

/* ---- every frame ---- */
function updateHomes(dt,live){thGoodsTick(dt);
  if(!P.foot&&HM.cur)homeLeave();const x=bodyX(),z=bodyZ(),night=FX.night.value;
  hGlow.color.setRGB(lerp(.15,1,night),lerp(.19,.80,night),lerp(.23,.50,night));
  /* a mortgage outlives a visit; the bank's loan doesn't, so remember it here */
  if(!HM.on){HM.on=true;if(HOWN.owe>0&&!P.loan&&!HM.purse)P.loan=HOWN.owe;homesChanged();}
  if(HOWN.owe>0&&(HM.owT=(HM.owT||0)-dt)<0){HM.owT=2;const q=Math.min(HOWN.owe,Math.max(0,P.loan));if(q!==HOWN.owe){HOWN.owe=q;saveHomes();}}
  for(const c of LIFTS){if(c.el<900)c.el+=dt;}
  for(const B of HBLD){const d=Math.hypot(B.x-x,B.z-z),near=d<(B.lifts?90:75),me=HM.cur===B;
    B.levels.forEach((L,i)=>{const v=B.lifts&&i?me&&(HM.car<0?HM.lv===i:liftLv(LIFTS[HM.car])===i):near&&!(B.lifts&&me&&(HM.lv||HM.car>=0&&liftLv(LIFTS[HM.car])!==0)&&!HM.bal);L.inner.visible=v;if(L.glass)L.glass.visible=v;if(L.far)L.far.visible=!v;if(B.lifts&&i){L.g.visible=v;if(L.skin)L.skin.visible=!v;}});
    if(B.land)B.land.visible=d<1300;
    if(!near&&!me)continue;
    moveDrapes(B,dt);runWater(B,dt);
    for(const q of HDRS)if(q.B===B)q.m.rotation.y=lerp(q.m.rotation.y,doorShut(q)?q.cl:q.op,1-Math.exp(-dt*7));
    if(B.lifts)B.ext.visible=!(me&&HM.car>=0&&liftLv(LIFTS[HM.car])<0);   /* or the slabs would pass through your head */
    if(B.lifts)for(const c of LIFTS){const o=liftOpen(c),lv=liftLv(c),yy=liftY(B,c);c.g.position.y=yy;c.g.visible=me||lv===0;c.leaves.forEach((p,i)=>{const k=i===lv?o:0;for(const q of p)q.m.position.x=c.cx+q.s*(.3+.59*k);});for(const q of c.own)q.m.position.x=q.s*(.3+.59*o);
      /* the number over the doors */
      const f=Math.round(lerp(LFLOOR(c.f),LFLOOR(c.t),liftAt(c))),mv=lv<0,up=LFLOOR(c.t)>LFLOOR(c.f),s=(f?String(f):'L')+(mv?up?'u':'d':'');if(s!==c.dig){c.dig=s;const{g,t}=c.scr;g.fillStyle='#1a1410';g.fillRect(0,0,128,64);g.fillStyle='#ffb347';g.font='800 46px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(f<0?'P':f||'L',mv?78:64,35);if(mv){g.beginPath();const u=up?-1:1;g.moveTo(26,32+u*14);g.lineTo(12,32-u*10);g.lineTo(40,32-u*10);g.fill();}t.needsUpdate=true;}
      if(!c.rang&&liftHome(c)){c.rang=true;if(live&&me&&(HM.car===c.i||HM.lv===c.t&&HM.car<0))liftDing(LFLOOR(c.t)>LFLOOR(c.f));}}
    if(me&&HM.car>=0&&liftHome(LIFTS[HM.car]))HM.lv=LIFTS[HM.car].t;}
  gdTick(dt);washSound();updateNvHomes(dt);
  liftHum(live&&!!HM.cur&&HM.car>=0&&liftLv(LIFTS[HM.car])<0);
  /* a mate in a lift rides on its floor, not a step behind it */
  for(const m of COOP.mates.values()){const h=m.s.$;if(!h||h.car<0||!m.s.foot)continue;const B=HBLD.find(b=>b.lifts);if(B&&Math.hypot(m.fx-B.x,m.fz-B.z)<14){m.fy=B.y+liftY(B,LIFTS[h.car]);m.walk.g.position.y=m.fy;}}
  if((HM.t-=dt)<0){HM.t=.4;paintBoards();paintWalls();if(phoneOpen&&phApp==='homes')drawHomes();}
  HM.spot=live&&P.foot?homeSpot():null;if(HM.spot||HM.cur)nearW=null;
}
