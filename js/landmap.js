/* ================= the land on the map =================
   Relief for the phone's map and the big one: hills shaded, moors, woods, farmland, towns, lakes, the border and names.
   The relief is worked out a few rows at a time once you're playing, coarse first, so it never holds anything up. */
const LMAP={c:null,k:80,w:0,h:0,at:0,pass:0,hs:null,x0:0,z0:0,done:false,n:0};
const _lmc=new THREE.Color();
function lmapCol(x,z,h,s){let r=74,g=98,b=62;const f=vnoise(x/420,z/420),q=ftab(Math.floor(x/260),Math.floor(z/210),1);
  r+=(q-.5)*9+(f-.5)*16;g+=(q-.5)*6+(f-.5)*12;b+=(f-.5)*8;                                                  /* a patchwork of fields */
  for(const m of TER.moor){const w=smooth(-150,250,polySD(x,z,m.P));if(w>0){r=lerp(r,118,w);g=lerp(g,102,w);b=lerp(b,72,w);}}
  for(const k of TER.hills){const u=(x-k.cx)/k.rx,v=(z-k.cz)/k.rz,w=smooth(1.2,.6,Math.hypot(u,v));r=lerp(r,112,w*.8);g=lerp(g,116,w*.8);b=lerp(b,76,w*.8);}
  if(LANDX.length){const L=landX(x,z);if(L){L.colour(x,z,h,0,_lmc);const l=clamp(1+s*.7,.55,1.5)*230;return[_lmc.r*l,_lmc.g*l,_lmc.b*l];}}
  if(typeof landOf==='function'&&landOf(x,z)==='norvale'){const w=smooth(140,330,h);r=lerp(88,232,w);g=lerp(108,238,w);b=lerp(84,246,w);}
  const l=clamp(1+s*(typeof landOf==='function'&&landOf(x,z)==='norvale'?.32:1),.55,1.5)*.98;return[r*l,g*l,b*l];}
function lmapRow(j,st){const{w,k,x0,z0,hs}=LMAP,d=LMAP.im.data;for(let i=0;i<w;i+=st){const x=x0+(i+.5)*k,z=z0+(j+.5)*k,h=rawH(x,z);hs[j*w+i]=h;
    /* light from the north west, off the row above and the sample before */
    const hl=i>=st?hs[j*w+i-st]:h,hu=j>=st?hs[(j-st)*w+i]:h,s=((h-hl)+(h-hu))/(k*st)*1.9,c=lmapCol(x,z,h,s);
    for(let b=0;b<st&&j+b<LMAP.h;b++)for(let a=0;a<st&&i+a<w;a++){const q=((j+b)*w+i+a)*4;d[q]=c[0];d[q+1]=c[1];d[q+2]=c[2];d[q+3]=255;}}}
function lmapWork(ms){const L=LMAP;if(L.done)return;if(!L.c){L.x0=WW.x0-1500;L.z0=WW.z0-1500;L.w=Math.ceil((WW.x1-WW.x0+3000)/L.k);L.h=Math.ceil((WW.z1-WW.z0+3000)/L.k);L.c=document.createElement('canvas');L.c.width=L.w;L.c.height=L.h;L.g=L.c.getContext('2d');L.im=L.g.createImageData(L.w,L.h);L.hs=new Float32Array(L.w*L.h);}
  const t=performance.now();while(performance.now()-t<ms){const st=L.pass?1:4;if(L.at>=L.h){L.at=0;L.g.putImageData(L.im,0,0);L.n++;if(L.pass){L.done=true;L.hs=L.im=null;return;}L.pass=1;continue;}lmapRow(L.at,st);L.at+=st;}}
setInterval(()=>{if(started&&!LMAP.done&&!document.hidden){const n=LMAP.n;lmapWork(phoneOpen&&phApp==='gps'?9:2.5);if(LMAP.n!==n&&typeof FM!=='undefined'){FM.bk='';FM.dirty=true;}}},60);
const lmPoly=(g,T,P)=>{P.forEach((p,i)=>{const[a,b]=T(p[0],p[1]);i?g.lineTo(a,b):g.moveTo(a,b);});g.closePath();};
/* Aldmoor's sea runs on into the next country's: past the border it follows that shore instead */
const lmSea=P=>{const L=LANDX.find(L=>L.shore&&L.side>0);if(!L)return P;return P._l||(P._l=P.flatMap((p,i)=>p[0]<=WB.x1?[p]:P[i-1][0]<=WB.x1?L.shore:[]));};
let _lmTree=null;const lmTrees=()=>{if(_lmTree)return _lmTree;const c=document.createElement('canvas');c.width=c.height=26;const g=c.getContext('2d');g.fillStyle='rgba(28,58,34,.62)';g.fillRect(0,0,26,26);for(const[x,y]of[[6,9],[19,6],[13,18],[25,20],[-1,20],[3,27],[3,1]]){g.fillStyle='rgba(66,112,66,.75)';g.beginPath();g.moveTo(x,y-5);g.lineTo(x+3.4,y+3);g.lineTo(x-3.4,y+3);g.fill();}return _lmTree=c;};
function drawLand(g,T,sc,view){
  g.fillStyle='#4c6040';{const[a,b]=T(view[0],view[2]),[c,d]=T(view[1],view[3]);g.fillRect(a,b,c-a,d-b);}
  if(LMAP.c&&LMAP.n){const[a,b]=T(LMAP.x0,LMAP.z0),k=LMAP.k/sc;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(LMAP.c,a,b,LMAP.w*k,LMAP.h*k);}
  const pat=g.createPattern(lmTrees(),'repeat');for(const f of TER.forest){g.fillStyle=pat;g.beginPath();lmPoly(g,T,f.P);g.fill();g.strokeStyle='rgba(24,48,30,.6)';g.lineWidth=1.2;g.stroke();}
  /* towns, parks and works */
  for(const a of MAPDATA.areas){const P=a._w||(a._w=polyW(a.poly)),c={urban:'rgba(196,186,170,.42)',industrial:'rgba(150,140,160,.45)',retail:'rgba(190,160,150,.45)',park:'rgba(96,150,84,.75)',pedestrian:'rgba(226,212,184,.4)'}[a.type];if(!c)continue;g.fillStyle=c;g.beginPath();lmPoly(g,T,P);g.fill();}
  for(const pl of PLACES){if(MAPDATA.areas.some(a=>a.type==='urban'&&a.name===pl.name))continue;const[a,b]=T(pl.x,pl.z);g.fillStyle='rgba(196,186,170,.30)';g.beginPath();g.arc(a,b,pl.R*.62/sc,0,7);g.fill();}
  /* the sea, with the islands left out of it, and a pale line of shallows round the coast */
  g.save();g.beginPath();for(const P of TER.sea)lmPoly(g,T,lmSea(P));for(const L of LANDX)for(const P of L.isles||[])lmPoly(g,T,P);for(const l of TER.isle)lmPoly(g,T,l.P);g.fillStyle='#1d4a68';g.fill('evenodd');g.clip('evenodd');g.lineJoin='round';for(const[w,c]of[[420,'rgba(90,160,186,.16)'],[220,'rgba(110,180,200,.18)'],[80,'rgba(150,210,220,.25)']]){g.strokeStyle=c;g.lineWidth=w/sc*2;g.stroke();}g.restore();
  if(LANDS.tortanya)ttMapWater(g,T,sc);if(LANDS.altanuur)alMapWater(g,T,sc);if(LANDS.yunhai)yuMapWater(g,T,sc);
  g.fillStyle='#3f83b0';for(const l of TER.lakes){g.beginPath();lmPoly(g,T,l.P);g.fill();}
  if(typeof NVL!=='undefined'){g.fillStyle='#a9cfe0';for(const l of NVL){const P=l.P||l.poly;if(!P)continue;g.beginPath();lmPoly(g,T,P);g.fill();}}
  /* the railway: a thin line with ticks, dotted where it's in the tunnel */
  if(typeof RAIL!=='undefined'&&RAIL&&RAIL.pts)for(const RAIL of RAILS)for(const t of[false,true]){g.beginPath();let on=false;for(let i=0;i<RAIL.pts.length;i+=3){const p=RAIL.pts[i];if(!!p.tun!==t){on=false;continue;}const[a,b]=T(p.x,p.z);on?g.lineTo(a,b):g.moveTo(a,b);on=true;}g.lineJoin='round';g.strokeStyle='#1c1c22';g.lineWidth=t?1.5:3.2;g.setLineDash(t?[3,4]:[]);g.stroke();if(!t){g.strokeStyle='#f0ece2';g.lineWidth=1.7;g.setLineDash([6,6]);g.stroke();}g.setLineDash([]);}
  /* the border */
  g.strokeStyle='rgba(255,226,160,.75)';g.lineWidth=2;g.setLineDash([12,5,2,5]);const kz=-MAPDATA.bounds[1]*KM,X0=0,X1=30000,Z0=-20000,Z9=-33000,XN=13000;g.beginPath();for(const[x,z,m]of[[SOUTH_X,0,1],[X0,0],[X0,Z0],[X1,Z0],[X1,-7200],[XN,Z0,1],[XN,Z9],[X1,Z9],[X1,Z0]]){const[a,b]=T(x,z);m?g.moveTo(a,b):g.lineTo(a,b);}for(const L of LANDX){const[a,b]=T(L.x0,L.z0),[c,d]=T(L.x1,L.z1);g.rect(a,b,c-a,d-b);}g.stroke();g.setLineDash([]);
}
/* names of moors, woods and neighbours, and the numbers of the main roads */
function mapNames(g,T,sc,view){const put=(s,x,z,px,c,o={})=>{if(x<view[0]||x>view[1]||z<view[2]||z>view[3])return;const[a,b]=T(x,z);g.font=(o.i?'italic ':'')+(o.w||600)+' '+px+'px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';if('letterSpacing'in g)g.letterSpacing=(o.ls||0)+'px';g.lineJoin='round';g.lineWidth=3;g.strokeStyle='rgba(16,24,20,.55)';g.strokeText(s,a,b);g.fillStyle=c;g.fillText(s,a,b);if('letterSpacing'in g)g.letterSpacing='0px';};
  if(sc>3.5&&sc<80){for(const[L,c]of[[TER.moor,'#ecd9b4'],[TER.forest,'#cfe6c4'],[TER.hills,'#ece2c0']])for(const m of L){if(!m.name)continue;let x=0,z=0;for(const p of m.P){x+=p[0]/m.P.length;z+=p[1]/m.P.length;}const[,py]=T(x,z),pz=PLACES.some(p=>{const[a,b]=T(p.x,p.z),[u]=T(x,z);return Math.abs(a-u)<90&&Math.abs(b-py)<34;});put(m.name,x,z+(pz?40*sc:0),sc>22?10:12,c,{i:1,ls:.6});}
    for(const[s,x,z]of[['The Narrow Sea',21500,-600],...LANDS.tortanya?[['Tolumay Canyon',-8600,-8050],['Lake Memequa',-11700,-7000],['Mount Ombaluque',-13000,-17600]]:[],...LANDS.altanuur?[['The Plaits',40500,-32300],['Lake Selumeh',47350,-28350],['Kiln Canyon',45000,-26700],['The Slow Sea',52350,-33900],['Ribbon Pass',54100,-31600]]:[],...LANDS.yunhai?[['Long Mirror Lake',71000,-25500],['The Manhe',68600,-30400],['Old Heron',64600,-31180],['Peak of the Slow Bell',70600,-34700]]:[]])put(s,x,z,13,'#a9d3e6',{i:1,ls:1.5});}
  if(sc>14)for(const[s,x,z]of[['TORTANYA',-900,-8000],['DALMALIO',30900,-12000],['NORVALE',22000,-21100],['ALDMOOR',9000,-19200],...LANDX.map(L=>[L.name.toUpperCase()+' ',(L.x0+L.x1)/2,(L.z0+L.z1)/2])]){if(LANDX.some(L=>L.name.toUpperCase()===s))continue;g.save();if(s==='TORTANYA'||s==='DALMALIO'){const[a,b]=T(x,z);if(x>view[0]&&x<view[1]&&z>view[2]&&z<view[3]){g.translate(a,b);g.rotate(s==='TORTANYA'?-Math.PI/2:Math.PI/2);g.font='700 11px Rubik, sans-serif';g.textAlign='center';g.fillStyle='rgba(255,226,160,.8)';g.fillText(s.split('').join(' '),0,0);}}else put(s,x,z,11,'#ffe2a0',{w:700,ls:4});g.restore();}
  /* road numbers in little signs, a sensible way apart */
  if(sc<60){const seen=[];for(const r of ROADS){if(!['motorway','dual','a','b'].includes(r.cls)||r.tunnel)continue;const n=(/^([MABNSTKY]\d+)/.exec(r.name)||[])[1];if(!n||r.len<900)continue;const m=clamp(Math.round(r.len/(sc*260)),1,6);for(let k=0;k<m;k++){const p=r.pts[Math.floor(r.n*(k+.5)/m)],[a,b]=T(p.x,p.z);if(p.x<view[0]||p.x>view[1]||p.z<view[2]||p.z>view[3]||seen.some(q=>Math.hypot(q[0]-a,q[1]-b)<(q[2]===n?90:34)))continue;seen.push([a,b,n]);
      g.font='800 9.5px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';const w=g.measureText(n).width+8;g.fillStyle=n[0]==='M'?'#2f62c0':n[0]==='K'?'#1c2c5c':n[0]==='S'?'#1f86b8':n[0]==='N'||n[0]==='Y'?'#8a2a3a':n[0]==='A'||n[0]==='T'?'#1f7a4a':'#f4efe2';g.strokeStyle=n[0]==='B'?'#333':'#fff';g.lineWidth=1.2;g.beginPath();g.rect(a-w/2,b-7,w,14);g.fill();g.stroke();g.fillStyle=n[0]==='B'?'#222':n[0]==='A'||n[0]==='K'?'#ffe27a':'#fff';g.fillText(n,a,b+.5);}}}
}
