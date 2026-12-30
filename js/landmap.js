/* ================= the land on the map =================
   Relief for the phone's map and the big one: hills shaded, moors, woods, farmland, towns, lakes, the border and names.
   The relief is worked out a few rows at a time once you're playing, coarse first, so it never holds anything up. */
const LMAP={c:null,k:80,w:0,h:0,at:0,pass:0,hs:null,x0:0,z0:0,done:false,n:0};
const _lmc=new THREE.Color();
/* ---- the continent. The roads go where they go, in six squares; this is the rest of the land round them, which nobody can get to, so it's only ever on a map.
   MAPLIM   how far the map goes. LMRING the coast all the way round, in km, roughened up by lmShore. Where you can really get to the sea (LMQ) it's the real shore.
   lmShore(x,z)  how far inland, in metres: under nought is sea
   lmWho(x,z)    how much each country has of a place, adding up to 1: they run into each other a bit, and the borders wander, but not where a road goes over one */
const MAPLIM={x0:-31000,x1:87000,z0:-50000,z1:16000},LMQ=[9000,46000,-22000,2980];
const LMRING=[[10.4,4.8],[9,8],[5.5,11],[0,12],[-5,9.6],[-11,11.6],[-17,9],[-21,8.6],[-24.8,4],[-23.2,-2],[-26,-7],[-24.6,-13],[-27,-18],[-24,-23.4],[-19,-26],[-14.4,-25],[-11,-29.5],[-5,-34],[-1.4,-32.4],[3,-37.5],[9,-41.5],[14.6,-39.6],[21,-44.5],[28,-43],[33,-45.8],[41,-44.6],[48,-46.4],[55,-44],[62,-48.6],[70,-48.4],[76.6,-46],[81.4,-38.5],[79.8,-32],[83,-26],[80,-20],[75,-14.4],[70.4,-15],[66,-11],[62,-12.4],[58.5,-14.8],[55.4,-18.8],[52.6,-21.8],[49.4,-24],[46.4,-24.5],[44.9,-23.4],[44.5,-21.8],[43,-20],[31,-8],[14,-1.5],[12,0]].map(p=>p.map(v=>v*1000));
const LMISLES=[[-28.4,-12.2,1.5],[-27.6,-1,1.0],[-13.5,14,1.2],[4.4,14,.9],[-10.6,-33.6,1.5],[-14.4,-30.6,.8],[6,-44.6,1.1],[37,-48,1.0],[84.4,-33.6,1.1],[84.8,-20.4,1.6],[79.4,-14.6,.9],[56.5,-9.4,1.5],[59.6,-6.6,.8],[51.6,-14.6,.9],[66.4,-5.6,1.2]];
const LMW=[['aldmoor',0,30,-20,14],['tortanya',-34,0,-22,14],['norvale',-34,30,-52,-20],['dalmalio',30,46,-22,8],['altanuur',30,56,-52,-22],['yunhai',56,90,-52,-4]].map(q=>[q[0],...q.slice(1).map(v=>v*1000)]);
let _lmG=null;const lmGates=()=>{if(_lmG)return _lmG;const L=[[0,-9400],[0,-6400],[30000,-13800],[30000,-10400],[23500,-20000],[37200,-22000]];for(const r of ROADS)for(const p of[r.pts[0],r.pts[r.n-1]])if(Math.abs(p.x-56000)<60)L.push([p.x,p.z]);return _lmG=L;};
const _boxIn=(x,z,a,b,c,d)=>{const u=Math.min(x-a,b-x),v=Math.min(z-c,d-z);return u>0&&v>0?Math.min(u,v):-Math.hypot(Math.max(0,-u),Math.max(0,-v));};
function lmShore(x,z){const q=_boxIn(x,z,...LMQ);if(q>0)return clamp(-seaSD(x,z),-9000,9000);let d=polySD(x,z,LMRING);const a=smooth(0,4500,-q);d+=a*((fbm(x/6800+31,z/6800+7,3)-.5)*5200+(fbm(x/1500+3,z/1500+90,2)-.5)*1500);
  for(const[ix,iz,r]of LMISLES){const e=Math.hypot(x-ix*1000,z-iz*1000);if(e<r*2600)d=Math.max(d,r*1000-e+(fbm(x/1100+ix,z/1100+iz,2)-.5)*1900);}return d;}
/* soft: the same, but for the colours: one country's ground takes a few kilometres to turn into the next one's. Only here; the borders on the map are where they are */
const _ls=[0,0,0,0,0,0];function lmSoft(x,z){let g=1e9;for(const p of lmGates())g=Math.min(g,Math.hypot(x-p[0],z-p[1]));const a=lerp(2500,6500,smooth(900,6000,g)),X=x+(fbm(x/5200+11,z/5200+50,3)-.5)*a+(fbm(x/1300+5,z/1300+8,2)-.5)*2600,Z=z+(fbm(x/5200+70,z/5200+21,3)-.5)*a+(fbm(x/1300+60,z/1300+3,2)-.5)*2600;let t=0;for(let i=0;i<6;i++){const L=LMW[i];t+=_ls[i]=Math.exp(clamp(_boxIn(X,Z,L[1],L[2],L[3],L[4]),-16000,7500)/2700);}for(let i=0;i<6;i++)_ls[i]/=t;return _ls;}
const _lw=[0,0,0,0,0,0];
function lmWho(x,z){let g=1e9;for(const p of lmGates())g=Math.min(g,Math.hypot(x-p[0],z-p[1]));const a=smooth(900,6000,g)*5200,X=x+(fbm(x/5200+11,z/5200+50,3)-.5)*a,Z=z+(fbm(x/5200+70,z/5200+21,3)-.5)*a;let t=0;for(let i=0;i<6;i++){const L=LMW[i];t+=_lw[i]=Math.exp(clamp(_boxIn(X,Z,L[1],L[2],L[3],L[4]),-9000,350)/330);}for(let i=0;i<6;i++)_lw[i]/=t;return _lw;}
/* how high it is where there's nothing real to go by, and how far to believe the real ground: not at all past the last road */
const _rdg=(x,z,k)=>{const n=1-Math.abs(fbm(x/k,z/k,4)*2-1);return n*n;};
const LMREL=[(x,z)=>40+fbm(x/2600,z/2600,3)*150,(x,z)=>90+fbm(x/2400,z/2400,3)*150+smooth(-14000,-20000,x)*_rdg(x,z,5200)*500,(x,z)=>260+_rdg(x,z,4600)*1050,(x,z)=>60+_rdg(x,z,3200)*300,(x,z)=>420+_rdg(x,z,5200)*760,(x,z)=>150+_rdg(x,z,3600)*620];
const LMREAL=[[0,30,-20,3],[-17,0,-20,2.5],[13,30,-33,-20],[30,46,-22,3],[30,56,-38,-24.5],[56,75,-46.4,-19]].map(q=>q.map(v=>v*1000));
function lmHigh(x,z,W){let r=-1e9;for(const q of LMREAL)r=Math.max(r,_boxIn(x,z,...q));const t=smooth(-1800,900,r);let h=0;if(t<1){for(let i=0;i<6;i++)if(W[i]>.02)h+=W[i]*LMREL[i](x,z);}return t>0?lerp(h,rawH(x,z),t):h;}
function lmHome(x,z,h){let r=74,g=98,b=62;const f=vnoise(x/420,z/420),q=ftab(Math.floor(x/260),Math.floor(z/210),1);
  r+=(q-.5)*9+(f-.5)*16;g+=(q-.5)*6+(f-.5)*12;b+=(f-.5)*8;                                                  /* a patchwork of fields */
  for(const m of TER.moor){const w=smooth(-150,250,polySD(x,z,m.P));if(w>0){r=lerp(r,118,w);g=lerp(g,102,w);b=lerp(b,72,w);}}
  for(const k of TER.hills){const u=(x-k.cx)/k.rx,v=(z-k.cz)/k.rz,w=smooth(1.2,.6,Math.hypot(u,v));r=lerp(r,112,w*.8);g=lerp(g,116,w*.8);b=lerp(b,76,w*.8);}
  /* woods and uplands in the parts there's no road to */const e=smooth(300,2500,-_boxIn(x,z,0,30000,-20000,3000));if(e>0){const w=e*smooth(.52,.62,fbm(x/2100+9,z/2100+4,3));r=lerp(r,52,w*.7);g=lerp(g,82,w*.7);b=lerp(b,52,w*.7);}
  _lmO[0]=r;_lmO[1]=g;_lmO[2]=b;}
/* the snow country: pines in the valleys, blue in the shade */
function lmSnow(x,z,h){const f=fbm(x/1500+40,z/1500+8,3),p=smooth(.50,.60,f)*(1-smooth(620,1000,h))*.62,q=smooth(900,1300,h);_lmO[0]=lerp(lerp(206,238,q),74,p);_lmO[1]=lerp(lerp(218,243,q),100,p);_lmO[2]=lerp(lerp(226,249,q),96,p);}
const _lmO=[0,0,0],_lmL=k=>LANDX.find(L=>L.k===k);
function lmLand(x,z,h,s,W){let r=0,g=0,b=0;for(let i=0;i<6;i++){const w=W[i];if(w<.03)continue;const L=i===0||i===2?null:_lmL(LMW[i][0]);if(L){/* plain into jungle, sand into grass: over a few kilometres as well, so a handful of spots round about, never the same ones twice */_lmO[0]=_lmO[1]=_lmO[2]=0;for(let k=0;k<5;k++){const u=((k+vnoise(x/140+k*9,z/140))/5-.5)*2,X=x+u*Math.abs(u)**.5*4200,Z=z+(vnoise(x/140,z/140+k*7)-.5)*3400;L.colour(X,Z,h,0,_lmc);_lmO[0]+=_lmc.r*46;_lmO[1]+=_lmc.g*46;_lmO[2]+=_lmc.b*46;}}else i===2?lmSnow(x,z,h):lmHome(x,z,h);const l=clamp(1+s*(i===2?.21:.62),.58,1.42)*w;r+=_lmO[0]*l;g+=_lmO[1]*l;b+=_lmO[2]*l;}return[r,g,b];}
/* how far off the land is, from anywhere at sea: worked out all at once on a grid, so there's no seam in it */
let _lmD=null;const LMDK=300;function lmDeep(x,z){if(!_lmD){const w=Math.ceil((MAPLIM.x1-MAPLIM.x0)/LMDK)+1,h=Math.ceil((MAPLIM.z1-MAPLIM.z0)/LMDK)+1,D=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)D[j*w+i]=lmShore(MAPLIM.x0+i*LMDK,MAPLIM.z0+j*LMDK)>0?0:1e6;
   const R=[[-1,0,1],[0,-1,1],[-1,-1,1.4142],[1,-1,1.4142],[-2,-1,2.2361],[2,-1,2.2361],[-1,-2,2.2361],[1,-2,2.2361]],go=(i,j,g)=>{let v=D[j*w+i];for(const[a,b,c]of R){const p=i+a*g,q=j+b*g;if(p>=0&&q>=0&&p<w&&q<h)v=Math.min(v,D[q*w+p]+c*LMDK);}D[j*w+i]=v;};
   for(let j=0;j<h;j++)for(let i=0;i<w;i++)go(i,j,1);for(let j=h-1;j>=0;j--)for(let i=w-1;i>=0;i--)go(i,j,-1);_lmD={D,w,h};}
  const{D,w,h}=_lmD,u=clamp((x-MAPLIM.x0)/LMDK,0,w-1.001),v=clamp((z-MAPLIM.z0)/LMDK,0,h-1.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*w+i;return lerp(lerp(D[k],D[k+1],a),lerp(D[k+w],D[k+w+1],a),b);}
/* the sea by how far out it is: pale over the shallows, and then down */
function lmSeaCol(d,x,z){d+=smooth(5000,300,_boxIn(x,z,MAPLIM.x0,MAPLIM.x1,MAPLIM.z0,MAPLIM.z1))*9000;const a=smooth(0,700,d),b=smooth(500,3200,d),c=smooth(2600,9000,d),n=(fbm(x/3000,z/3000,2)-.5)*7*b;return[lerp(lerp(lerp(118,70,a),36,b),23,c)+n,lerp(lerp(lerp(178,138,a),94,b),68,c)+n,lerp(lerp(lerp(186,164,a),128,b),102,c)+n];}
function lmapRow(j,st){const{w,k,x0,z0,hs}=LMAP,d=LMAP.im.data;for(let i=0;i<w;i+=st){const x=x0+(i+.5)*k,z=z0+(j+.5)*k,D=lmShore(x,z),q=_boxIn(x,z,...LMQ)>0;let c;
    if(D<(q?-260:0)){hs[j*w+i]=0;c=lmSeaCol(lmDeep(x,z),x,z);}
    else{const W=lmWho(x,z),h=lmHigh(x,z,W)*(q?1:smooth(-200,3200,D)*.92+.08);hs[j*w+i]=h;
     /* light from the north west, off the row above and the sample before */
     const hl=i>=st?hs[j*w+i-st]:h,hu=j>=st?hs[(j-st)*w+i]:h,s=((h-hl)+(h-hu))/(k*st)*1.9;c=lmLand(x,z,h,s,lmSoft(x,z));
     /* a bit of beach */const e=1-smooth(60,300,D);if(e>0){const m=e*(1-W[2]*.7)*.6;c[0]=lerp(c[0],206,m);c[1]=lerp(c[1],190,m);c[2]=lerp(c[2],148,m);}}
    for(let b=0;b<st&&j+b<LMAP.h;b++)for(let a=0;a<st&&i+a<w;a++){const q=((j+b)*w+i+a)*4;d[q]=c[0];d[q+1]=c[1];d[q+2]=c[2];d[q+3]=255;}}}
/* the sea on its own, small, to go inside the real shoreline when you're near enough to see it's a line */
function lmSeaSheet(){const k=400,w=Math.ceil((LMQ[1]-LMQ[0]+4000)/k),h=Math.ceil((LMQ[3]-LMQ[2]+4000)/k),c=document.createElement('canvas'),g=(c.width=w,c.height=h,c.getContext('2d')),im=g.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=LMQ[0]-2000+(i+.5)*k,z=LMQ[2]-2000+(j+.5)*k,o=lmSeaCol(lmDeep(x,z),x,z),q=(j*w+i)*4;im.data[q]=o[0];im.data[q+1]=o[1];im.data[q+2]=o[2];im.data[q+3]=255;}g.putImageData(im,0,0);return{c,k};}
/* where one country stops and the next starts, as lines */
function lmBorders(){const k=500,w=Math.ceil((MAPLIM.x1-MAPLIM.x0)/k),h=Math.ceil((MAPLIM.z1-MAPLIM.z0)/k),who=new Int8Array(w*h),S=new Map(),at=(x,z)=>x*4096+z,add=(a,b)=>{(S.get(a)||S.set(a,[]).get(a)).push(b);(S.get(b)||S.set(b,[]).get(b)).push(a);};
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=MAPLIM.x0+(i+.5)*k,z=MAPLIM.z0+(j+.5)*k;if(lmShore(x,z)<-100){who[j*w+i]=-1;continue;}const W=lmWho(x,z);let b=0;for(let q=1;q<6;q++)if(W[q]>W[b])b=q;who[j*w+i]=b;}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=who[j*w+i],r=i+1<w?who[j*w+i+1]:-1,d=j+1<h?who[(j+1)*w+i]:-1;if(a<0)continue;if(r>=0&&r!==a)add(at(i+1,j),at(i+1,j+1));if(d>=0&&d!==a)add(at(i,j+1),at(i+1,j+1));}
  const L=[],take=(a,b)=>{const p=S.get(a),i=p.indexOf(b);p.splice(i,1);const q=S.get(b);q.splice(q.indexOf(a),1);};const run=a=>{const P=[a];for(;;){const n=S.get(a);if(!n||!n.length)break;const b=n[0];take(a,b);P.push(b);a=b;if(S.get(a).length!==1)break;}if(P.length>2)L.push(P);};
  for(const[a,n]of S)if(n.length!==2)while(n.length)run(a);for(const[a,n]of S)while(n.length)run(a);
  /* off the squares, and rounded */return L.map(P=>{let Q=P.map(v=>[MAPLIM.x0+Math.floor(v/4096)*k,MAPLIM.z0+(v%4096)*k]);for(let t=0;t<4;t++)Q=Q.map((p,i)=>i&&i<Q.length-1?[(Q[i-1][0]+p[0]*2+Q[i+1][0])/4,(Q[i-1][1]+p[1]*2+Q[i+1][1])/4]:p);return Q;});}
function lmapWork(ms){const L=LMAP;if(L.done)return;if(!L.c){L.x0=MAPLIM.x0;L.z0=MAPLIM.z0;L.k=90;L.w=Math.ceil((MAPLIM.x1-MAPLIM.x0)/L.k);L.h=Math.ceil((MAPLIM.z1-MAPLIM.z0)/L.k);L.c=document.createElement('canvas');L.c.width=L.w;L.c.height=L.h;L.g=L.c.getContext('2d');L.im=L.g.createImageData(L.w,L.h);L.hs=new Float32Array(L.w*L.h);return;}
  if(!L.sea){L.sea=lmSeaSheet();return;}if(!L.brd){L.brd=lmBorders();return;}
  const t=performance.now();while(performance.now()-t<ms){const st=L.pass?1:4;if(L.at>=L.h){L.at=0;L.g.putImageData(L.im,0,0);L.n++;if(L.pass){L.done=true;L.hs=L.im=null;return;}L.pass=1;continue;}lmapRow(L.at,st);L.at+=st;}}
setInterval(()=>{if(started&&!LMAP.done&&!document.hidden){const n=LMAP.n;lmapWork(phoneOpen&&phApp==='gps'?9:2.5);if(LMAP.n!==n&&typeof FM!=='undefined'){FM.bk='';FM.dirty=true;}}},60);
const lmPoly=(g,T,P)=>{P.forEach((p,i)=>{const[a,b]=T(p[0],p[1]);i?g.lineTo(a,b):g.moveTo(a,b);});g.closePath();};
/* Aldmoor's sea runs on into the next country's: past the border it follows that shore instead */
const lmSea=P=>{const L=LANDX.find(L=>L.shore&&L.side>0);if(!L)return P;return P._l||(P._l=P.flatMap((p,i)=>p[0]<=WB.x1?[p]:P[i-1][0]<=WB.x1?L.shore:[]));};
let _lmTree=null;const lmTrees=()=>{if(_lmTree)return _lmTree;const c=document.createElement('canvas');c.width=c.height=26;const g=c.getContext('2d');g.fillStyle='rgba(28,58,34,.62)';g.fillRect(0,0,26,26);for(const[x,y]of[[6,9],[19,6],[13,18],[25,20],[-1,20],[3,27],[3,1]]){g.fillStyle='rgba(66,112,66,.75)';g.beginPath();g.moveTo(x,y-5);g.lineTo(x+3.4,y+3);g.lineTo(x-3.4,y+3);g.fill();}return _lmTree=c;};
function drawLand(g,T,sc,view){
  g.fillStyle='rgb(23,68,102)';{const[a,b]=T(view[0],view[2]),[c,d]=T(view[1],view[3]);g.fillRect(a,b,c-a,d-b);}
  if(LMAP.c&&LMAP.n){const[a,b]=T(LMAP.x0,LMAP.z0),k=LMAP.k/sc;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(LMAP.c,a,b,LMAP.w*k,LMAP.h*k);}
  const pat=g.createPattern(lmTrees(),'repeat');for(const f of TER.forest){g.fillStyle=pat;g.beginPath();lmPoly(g,T,f.P);g.fill();g.strokeStyle='rgba(24,48,30,.6)';g.lineWidth=1.2;g.stroke();}
  /* towns, parks and works */
  for(const a of MAPDATA.areas){const P=a._w||(a._w=polyW(a.poly)),c={urban:'rgba(196,186,170,.42)',industrial:'rgba(150,140,160,.45)',retail:'rgba(190,160,150,.45)',park:'rgba(96,150,84,.75)',pedestrian:'rgba(226,212,184,.4)'}[a.type];if(!c)continue;g.fillStyle=c;g.beginPath();lmPoly(g,T,P);g.fill();}
  for(const pl of PLACES){if(MAPDATA.areas.some(a=>a.type==='urban'&&a.name===pl.name))continue;const[a,b]=T(pl.x,pl.z);g.fillStyle='rgba(196,186,170,.30)';g.beginPath();g.arc(a,b,pl.R*.62/sc,0,7);g.fill();}
  /* the sea you can get to, with a proper edge, and a pale line round it */
  if(LMAP.sea&&LMAP.n){const S=LMAP.sea;g.save();{const[a,b]=T(LMQ[0],LMQ[2]),[c,d]=T(LMQ[1],LMQ[3]);g.beginPath();g.rect(a,b,c-a,d-b);g.clip();}g.beginPath();for(const P of TER.sea)lmPoly(g,T,lmSea(P));for(const L of LANDX)for(const P of L.isles||[])lmPoly(g,T,P);for(const l of TER.isle)lmPoly(g,T,l.P);g.clip('evenodd');const[a,b]=T(LMQ[0]-2000,LMQ[2]-2000);g.drawImage(S.c,a,b,S.c.width*S.k/sc,S.c.height*S.k/sc);g.restore();}
  if(LANDS.tortanya)ttMapWater(g,T,sc);if(LANDS.altanuur)alMapWater(g,T,sc);if(LANDS.yunhai)yuMapWater(g,T,sc);
  g.fillStyle='#3f83b0';for(const l of TER.lakes){g.beginPath();lmPoly(g,T,l.P);g.fill();}
  if(typeof NVL!=='undefined'){g.fillStyle='#a9cfe0';for(const l of NVL){const P=l.P||l.poly;if(!P)continue;g.beginPath();lmPoly(g,T,P);g.fill();}}
  /* the railway: a thin line with ticks, dotted where it's in the tunnel */
  if(typeof RAIL!=='undefined'&&RAIL&&RAIL.pts)for(const RAIL of RAILS)for(const t of[false,true]){g.beginPath();let on=false;for(let i=0;i<RAIL.pts.length;i+=3){const p=RAIL.pts[i];if(!!p.tun!==t){on=false;continue;}const[a,b]=T(p.x,p.z);on?g.lineTo(a,b):g.moveTo(a,b);on=true;}g.lineJoin='round';g.strokeStyle='#1c1c22';g.lineWidth=t?1.5:3.2;g.setLineDash(t?[3,4]:[]);g.stroke();if(!t){g.strokeStyle='#f0ece2';g.lineWidth=1.7;g.setLineDash([6,6]);g.stroke();}g.setLineDash([]);}
  /* the borders */
  if(LMAP.brd){g.lineCap=g.lineJoin='round';g.beginPath();for(const P of LMAP.brd)P.forEach((p,i)=>{const[a,b]=T(p[0],p[1]);i?g.lineTo(a,b):g.moveTo(a,b);});g.strokeStyle='rgba(30,22,30,.28)';g.lineWidth=5;g.stroke();g.strokeStyle='rgba(255,232,176,.9)';g.lineWidth=1.8;g.setLineDash([9,5,1,5]);g.stroke();g.setLineDash([]);g.lineCap='butt';}
}
/* the continent's name, a letter at a time, along a bit of a bend */
function lmTitle(g,T,sc,font,ink,edge){const N='WENDERRA';g.save();g.textAlign='center';g.textBaseline='middle';g.font=font;g.lineJoin='round';for(let i=0;i<8;i++){const t=i/7,[u,v]=T(lerp(21000,79000,t),10300-Math.sin(t*Math.PI)*2300);g.save();g.translate(u,v);g.rotate(-Math.cos(t*Math.PI)*2300*Math.PI/58000);if(edge){g.lineWidth=3;g.strokeStyle=edge;g.strokeText(N[i],0,0);}g.fillStyle=ink;g.fillText(N[i],0,0);g.restore();}g.restore();}
/* names of moors, woods and neighbours, and the numbers of the main roads */
function mapNames(g,T,sc,view){const put=(s,x,z,px,c,o={})=>{if(x<view[0]||x>view[1]||z<view[2]||z>view[3])return;const[a,b]=T(x,z);g.font=(o.i?'italic ':'')+(o.w||600)+' '+px+'px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';if('letterSpacing'in g)g.letterSpacing=(o.ls||0)+'px';g.lineJoin='round';g.lineWidth=3;g.strokeStyle='rgba(16,24,20,.55)';g.strokeText(s,a,b);g.fillStyle=c;g.fillText(s,a,b);if('letterSpacing'in g)g.letterSpacing='0px';};
  if(sc>3.5&&sc<80){for(const[L,c]of[[TER.moor,'#ecd9b4'],[TER.forest,'#cfe6c4'],[TER.hills,'#ece2c0']])for(const m of L){if(!m.name)continue;let x=0,z=0;for(const p of m.P){x+=p[0]/m.P.length;z+=p[1]/m.P.length;}const[,py]=T(x,z),pz=PLACES.some(p=>{const[a,b]=T(p.x,p.z),[u]=T(x,z);return Math.abs(a-u)<90&&Math.abs(b-py)<34;});put(m.name,x,z+(pz?40*sc:0),sc>22?10:12,c,{i:1,ls:.6});}
    for(const[s,x,z]of[['The Narrow Sea',21500,-600],...LANDS.tortanya?[['Tolumay Canyon',-8600,-8050],['Lake Memequa',-11700,-7000],['Mount Ombaluque',-13000,-17600]]:[],...LANDS.altanuur?[['The Plaits',40500,-32300],['Lake Selumeh',47350,-28350],['Kiln Canyon',45000,-26700],['The Slow Sea',52350,-33900],['Ribbon Pass',54100,-31600]]:[],...LANDS.yunhai?[['Long Mirror Lake',71000,-25500],['The Manhe',68600,-30400],['Old Heron',64600,-31180],['Peak of the Slow Bell',70600,-34700],...yvNames()]:[]])put(s,x,z,13,'#a9d3e6',{i:1,ls:1.5});}
  if(sc>14)for(const[s,x,z]of[['TORTANYA',-11500,-9500],['DALMALIO',37800,-17600],['NORVALE',4000,-28500],['ALDMOOR',8500,-17200],['ALTANUUR',42500,-37600],['YUNHAI',67000,-40200]])put(s,x,z,sc>60?12:14,'#ffe9b8',{w:700,ls:sc>60?3:6});
  /* and what it's all called, in the open sea to the south, once you're far enough out to see the lot */
  if(sc>85)lmTitle(g,T,sc,'800 '+(5600/sc).toFixed(1)+'px Rubik, sans-serif','rgba(255,240,205,.92)','rgba(8,30,48,.55)');
  if(sc>30)for(const[s,x,z]of[['The Cold Sea',-20000,-42500],['The Outer Sea',71500,-3500],['The Long Gulf',54200,-11500],['The Old Ocean',-22500,13800]])put(s,x,z,12,'#b6dcec',{i:1,ls:1.5});
  /* road numbers in little signs, a sensible way apart */
  if(sc<60){const seen=[];for(const r of ROADS){if(!['motorway','dual','a','b'].includes(r.cls)||r.tunnel||yvHidR(r))continue;const n=(/^((?:AN|[MABDNSTKY])\d+)/.exec(r.name)||[])[1];if(!n||r.len<900)continue;const m=clamp(Math.round(r.len/(sc*260)),1,6);for(let k=0;k<m;k++){const p=r.pts[Math.floor(r.n*(k+.5)/m)],[a,b]=T(p.x,p.z);if(p.x<view[0]||p.x>view[1]||p.z<view[2]||p.z>view[3]||seen.some(q=>Math.hypot(q[0]-a,q[1]-b)<(q[2]===n?90:34)))continue;seen.push([a,b,n]);
      g.font='800 9.5px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';const w=g.measureText(n).width+8;g.fillStyle=n==='A8'?'#2f62c0':n[1]==='N'?'#1c2c5c':n[0]==='D'?'#1f86b8':n[0]==='N'||n[0]==='Y'?'#8a2a3a':n[0]==='A'||n[0]==='T'?'#1f7a4a':'#f4efe2';g.strokeStyle=n[0]==='B'?'#333':'#fff';g.lineWidth=1.2;g.beginPath();g.rect(a-w/2,b-7,w,14);g.fill();g.stroke();g.fillStyle=n[0]==='B'?'#222':n[0]==='A'&&n!=='A8'?'#ffe27a':'#fff';g.fillText(n,a,b+.5);}}}
}
