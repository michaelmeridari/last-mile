/* ---------- the Norvale Embassy, in the middle of Aldbury ----------
   A town house with a flag over the door (embassyFront) and one big room inside (furnishEmbassy): the counter, a row of
   chairs, posters, and a chalet under glass. The form you fill in, and what you get for it, are in js/visa.js.
   Loaded before buildings.js, which builds it. */
const NVC={red:0x8a2a3a,yel:0xf0d060,redS:'#8a2a3a',yelS:'#f0d060',deep:'#5c1826'};
/* Norvale's crest: two peaks, a spruce and a star on a maroon shield. x,y the middle, s the height */
function norvCrest(g,x,y,s,plain){g.save();g.translate(x,y);g.scale(s/100,s/100);const sh=()=>{g.beginPath();g.moveTo(-40,-46);g.quadraticCurveTo(0,-54,40,-46);g.lineTo(40,4);g.bezierCurveTo(40,30,18,42,0,50);g.bezierCurveTo(-18,42,-40,30,-40,4);g.closePath();};
  sh();g.fillStyle=plain||NVC.redS;g.fill();g.save();sh();g.clip();const Y=plain?'rgba(255,255,255,.85)':NVC.yelS,S=plain?'rgba(255,255,255,.55)':'#fff';
  g.fillStyle=Y;g.beginPath();g.moveTo(-44,24);g.lineTo(-13,-18);g.lineTo(2,2);g.lineTo(16,-8);g.lineTo(44,24);g.lineTo(44,28);g.lineTo(-44,28);g.fill();
  g.fillStyle=S;for(const[a,b,w,h]of[[-13,-18,9,13],[16,-8,7,9]]){g.beginPath();g.moveTo(a,b);g.lineTo(a+w,b+h);g.lineTo(a+w*.3,b+h*.72);g.lineTo(a-w*.2,b+h*1.1);g.lineTo(a-w*.6,b+h*.75);g.lineTo(a-w,b+h*1.15);g.fill();}
  g.fillStyle=plain?'rgba(0,0,0,.35)':'#1f4a38';for(const[a,b,k]of[[0,42,1],[-22,34,.62],[22,34,.62]])for(let i=0;i<3;i++){g.beginPath();g.moveTo(a,b-(26-i*7)*k);g.lineTo(a+(6+i*3)*k,b-(12-i*6)*k);g.lineTo(a-(6+i*3)*k,b-(12-i*6)*k);g.fill();}
  g.fillStyle=Y;g.beginPath();for(let i=0;i<10;i++){const q=i*Math.PI/5-Math.PI/2,r=i%2?3.2:7.6;g.lineTo(14+Math.cos(q)*r,-31+Math.sin(q)*r);}g.fill();g.restore();
  sh();g.strokeStyle=plain?'rgba(255,255,255,.8)':NVC.yelS;g.lineWidth=4;g.stroke();g.restore();}
/* a range of snowy mountains into any canvas: far ones paler; r a random function */
function alps(g,w,h,r,o){o=o||{};const sky=g.createLinearGradient(0,0,0,h*.75),S=o.sky||['#2f5f9a','#9cc4dc','#f6d9b4'];S.forEach((c,i)=>sky.addColorStop(i/(S.length-1),c));g.fillStyle=sky;g.fillRect(0,0,w,h);
  const rows=o.rows||3;for(let q=0;q<rows;q++){const base=h*(o.y||.62)+q*h*.09,A=h*(.46-.09*q),n=5+q*2,pts=[];for(let i=0;i<=n;i++){pts.push([w*(i-.15)/(n-.3),base-A*(i%2?.62+r()*.38:.16+r()*.22)]);}
    /* roughen the ridge */
    let L=pts;for(let k=0;k<4;k++){const M=[];for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1];M.push(a,[(a[0]+b[0])/2+(r()-.5)*(b[0]-a[0])*.2,(a[1]+b[1])/2+(r()-.5)*Math.abs(b[0]-a[0])*.30]);}M.push(L[L.length-1]);L=M;}
    const f=q/(rows-1||1),snow=`rgb(${lerp(214,250,f)|0},${lerp(226,251,f)|0},${lerp(240,255,f)|0})`,shade=`rgb(${lerp(160,104,f)|0},${lerp(184,136,f)|0},${lerp(212,176,f)|0})`;
    g.fillStyle=snow;g.beginPath();g.moveTo(0,h);for(const p of L)g.lineTo(p[0],p[1]);g.lineTo(w,h);g.fill();
    /* the side away from the sun, under every stretch that falls to the right */
    g.save();g.beginPath();g.moveTo(0,h);for(const p of L)g.lineTo(p[0],p[1]);g.lineTo(w,h);g.clip();g.fillStyle=shade;for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1];if(b[1]<=a[1])continue;const d=(b[1]-a[1])*2.2+h*.06;g.globalAlpha=.8;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0]+1,b[1]);g.lineTo(b[0]-d*.12,b[1]+d*1.2);g.lineTo(a[0]-d*.16,a[1]+d*.8);g.fill();}g.restore();g.globalAlpha=1;}
  /* woods along the foot */
  const tree=(x,y,s,c)=>{g.fillStyle=c;for(let i=0;i<3;i++){g.beginPath();g.moveTo(x,y-s*(1-i*.26));g.lineTo(x+s*(.16+i*.07),y-s*(.5-i*.22));g.lineTo(x-s*(.16+i*.07),y-s*(.5-i*.22));g.fill();}};
  if(o.trees!==0){const y0=h*(o.wood||.86);for(let k=0;k<w/5;k++)tree(r()*w,y0+r()*h*.05,h*(.07+r()*.06),r()<.5?'#2b4c44':'#38604f');}
  return tree;}
/* ---- outside ---- */
function embassyFront(g,r){const hx=SW/2,hz=SD/2,p=new GB(),CR=0xe8dcc2,ST=0xf6f1e4,SL=0x3f444d,MA=NVC.red,GR=0x24282c,T0=5.35,T1=9.3;
  /* the floor above, with stone bands and corner blocks */
  p.box(-hx,T0,-hz,hx,T1,hz,CR);for(const s of[-1,1])for(let k=0;k<11;k++){const w=k%2?.55:.8,y=.1+k*.84;if(y>T1-.6)break;p.box(s>0?hx-w:-hx-.05,y,hz-w,s>0?hx+.05:-hx+w,y+.72,hz+.05,ST,true);}
  p.box(-hx-.22,SH-.1,-hz-.22,hx+.22,T0+.02,hz+.22,ST,true);p.box(-hx-.2,T1-.12,-hz-.2,hx+.2,T1+.14,hz+.2,ST,true);p.box(-hx-.42,T1+.14,-hz-.42,hx+.42,T1+.42,hz+.42,ST,true);for(let x=-8.6;x<=8.61;x+=.86)p.cbox(x,T1+.05,hz+.28,.22,.18,.22,ST,true);
  /* slate roof with three dormers and two chimneys */
  {const a=.25,b=2.5,y0=T1+.42,y1=y0+2.3,A=[[-hx-a,y0,hz+a],[hx+a,y0,hz+a],[hx+a,y0,-hz-a],[-hx-a,y0,-hz-a]],B=[[-hx+b*.6,y1,hz-b],[hx-b*.6,y1,hz-b],[hx-b*.6,y1,-hz+b],[-hx+b*.6,y1,-hz+b]];for(let i=0;i<4;i++){const j=(i+1)%4;p.quad(A[i],A[j],B[j],B[i],SL);}p.quad(B[0],B[1],B[2],B[3],0x4a4f58);
   for(const x of[-5.2,0,5.2]){p.box(x-.72,y0+.2,hz-2.2,x+.72,y0+1.62,hz-.35,ST);p.quad([x-.9,y0+1.58,hz-.2],[x,y0+2.16,hz-.2],[x,y0+2.16,hz-2.6],[x-.9,y0+1.58,hz-2.6],SL);p.quad([x,y0+2.16,hz-.2],[x+.9,y0+1.58,hz-.2],[x+.9,y0+1.58,hz-2.6],[x,y0+2.16,hz-2.6],SL);p.tri([x-.86,y0+1.6,hz-.26],[x+.86,y0+1.6,hz-.26],[x,y0+2.12,hz-.26],ST);}
   for(const x of[-7.2,7.2]){p.box(x-.45,y0+.6,-2,x+.45,y1+1.0,-.9,0x9a5a44);p.box(x-.53,y1+1.0,-2.08,x+.53,y1+1.15,-.82,ST,true);for(const z of[-1.7,-1.2])p.tube([x,y1+1.1,z],[x,y1+1.55,z],.13,.11,8,0xb06a45);}}
  /* windows: white frames, maroon shutters, a sill with a box of red flowers. The panes are one mesh that lights up after dark */
  const W=new GB(),win=(x,y,w,h,sh,zz)=>{const hz=zz||SD/2;W.quad([x-w/2,y,hz+.03],[x+w/2,y,hz+.03],[x+w/2,y+h,hz+.03],[x-w/2,y+h,hz+.03],0xffffff);for(const s of[-1,1])p.cbox(x+s*w/2,y+h/2,hz+.04,.1,h+.1,.1,ST,true);p.cbox(x,y+h,hz+.05,w+.26,.14,.14,ST,true);p.cbox(x,y-.04,hz+.1,w+.34,.1,.24,ST,true);p.cbox(x,y+h/2,hz+.045,.05,h,.06,ST);p.cbox(x,y+h*.52,hz+.05,w,.06,.07,ST);p.cbox(x,y+h*.26,hz+.045,w,.035,.05,ST);p.cbox(x,y+h*.76,hz+.045,w,.035,.05,ST);
    if(sh)for(const s of[-1,1]){const q=x+s*(w/2+.36);p.cbox(q,y+h/2,hz+.05,.52,h,.07,MA,true);for(let k=0;k<9;k++)p.cbox(q,y+.18+k*(h-.36)/8,hz+.09,.4,.05,.03,0x6e2030,true);}};
  for(const x of[-7,-3.5,0,3.5,7]){win(x,6.15,1.2,2.1,true);if(x)for(let k=0;k<7;k++)p.cbox(x-.5+k*.166,6.13+(k%2)*.05,hz+.26,.15,.17,.17,[0xc8322a,0x4c6a34,0xd84a4a,0x4c6a34][k%4],true);if(x)p.cbox(x,6.0,hz+.26,1.24,.16,.22,0x5a3a28,true);}
  for(const x of[-5.2,0,5.2])win(x,T1+.42+.42,.7,.9,false,hz-.35);   /* the dormers */
  /* the ground floor windows divided up, with a stone surround and a keystone */
  for(const s of[-1,1]){const c=s*5;p.box(c-2.55,3.05,hz,c+2.55,3.3,hz+.12,ST,true);p.box(c-2.55,.68,hz,c+2.55,.85,hz+.18,ST,true);p.cbox(c,3.22,hz+.1,.34,.52,.16,ST,true);for(const x of[-1.15,1.15])p.cbox(c+x,1.95,hz-.02,.06,2.2,.08,ST);p.cbox(c,2.35,hz-.02,4.6,.06,.08,ST);}
  /* two columns and a balcony over the door */
  for(const s of[-1,1]){const x=s*1.85,z=hz+1.5;p.cbox(x,.14,z,.62,.28,.62,ST);p.tube([x,.28,z],[x,2.95,z],.21,.175,16,ST);p.cbox(x,3.0,z,.5,.14,.5,ST,true);p.box(s*1.85-.16,.02,hz,s*1.85+.16,2.95,hz+.12,ST,true);addCirc(...embAt(r,x,z),.3);}
  p.box(-2.35,3.06,hz,2.35,3.5,hz+1.95,ST,true);p.box(-2.5,3.5,hz,2.5,3.62,hz+2.1,ST,true);for(let k=0;k<=12;k++)p.tube([-2.3+k*.3833,3.62,hz+1.95],[-2.3+k*.3833,4.32,hz+1.95],.035,.035,6,GR);for(const s of[-1,1])for(let k=0;k<5;k++)p.tube([s*2.3,3.62,hz+.25+k*.4],[s*2.3,4.32,hz+.25+k*.4],.035,.035,6,GR);p.box(-2.36,4.32,hz+1.9,2.36,4.39,hz+2.0,GR,true);for(const s of[-1,1])p.box(s*2.31-.05,4.32,hz,s*2.31+.05,4.39,hz+2,GR,true);
  /* maroon mat on the step, spruces in tubs, a lantern each side */
  p.box(-1.0,.02,hz+.05,1.0,.045,hz+2.4,MA);const G=[];for(const s of[-1,1]){const x=s*3.0,z=hz+1.15;p.tube([x,0,z],[x,.55,z],.3,.36,14,0x5a3a28);for(let k=0;k<4;k++)p.tube([x,.5+k*.36,z],[x,1.08+k*.36,z],.48-k*.1,.05,12,k%2?0x2f5a40:0x28503a,true);addCirc(...embAt(r,x,z),.4);
    const l=s*1.5;p.cbox(l,2.42,hz+.16,.05,.05,.3,GR);p.cbox(l,2.52,hz+.32,.24,.05,.24,GR,true);p.cbox(l,2.16,hz+.32,.2,.04,.2,GR,true);G.push(l);}
  /* the flag on its slanting pole, hanging in soft folds */
  {const a=[0,4.5,hz+1.7],b=[0,8.1,hz+4.6];p.tube(a,b,.07,.05,8,0xf0ece0);const bl=(t)=>[0,lerp(a[1],b[1],t),lerp(a[2],b[2],t)];p.tube(b,[0,b[1]+.12,b[2]+.1],.1,.1,8,0xd8b040,true);
   const C=[MA,NVC.yel,MA],n=5;for(let k=0;k<3;k++)for(let i=0;i<n;i++){const t0=.98-(k*n+i)*.62/15,t1=.98-(k*n+i+1)*.62/15,P0=bl(t0),P1=bl(t1),dx=q=>.13*Math.sin(q*1.25),A=dx(k*n+i),B=dx(k*n+i+1),D=2.15,m=(P,x,d)=>[x*d/D+.03*d,P[1]-d,P[2]-.05*d];const c=new THREE.Color(C[k]).multiplyScalar(i%2?.88:1);
     for(const[d0,d1]of[[0,.9],[.9,D]]){p.quad(m(P0,A,d1),m(P1,B,d1),m(P1,B,d0),m(P0,A,d0),c);p.quad(m(P1,B,d1),m(P0,A,d1),m(P0,A,d0),m(P1,B,d0),c);}}}
  /* and one on the roof, flying the length of the street */
  p.tube([0,T1+2.4,1.5],[0,T1+7.4,1.5],.08,.05,8,0xf0ece0);p.tube([0,T1+7.4,1.5],[0,T1+7.55,1.5],.1,.1,8,0xd8b040,true);for(let k=0;k<12;k++){const x=q=>.06+q*.28,z=q=>1.5+.13*Math.sin(q*.8)*Math.min(1,q/3),c=new THREE.Color([MA,NVC.yel,MA][Math.floor(k/4)]).multiplyScalar(k%2?.93:1),A=[x(k),T1+5.3-k*.012,z(k)],B=[x(k+1),T1+5.3-(k+1)*.012,z(k+1)],C2=[B[0],B[1]+1.9,B[2]],D2=[A[0],A[1]+1.9,A[2]];p.quad(A,B,C2,D2,c);p.quad(B,A,D2,C2,c);}
  const m=new THREE.Mesh(p.build(),furnMat);m.castShadow=m.receiveShadow=true;g.add(m);
  const wm=new THREE.MeshBasicMaterial({color:0xffd98a});winMats.push(wm);g.add(new THREE.Mesh(W.build(),wm));
  const lm=new THREE.Mesh((q=>{for(const l of G)q.cbox(l,2.34,hz+.32,.15,.3,.15,0xffffff,true);return q.build();})(new GB()),lampHeadMat);g.add(lm);
  /* the name along the stone band, the crest over the door, and the brass plate */
  const lit=t=>new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.22});
  const nm=new THREE.Mesh(new THREE.PlaneGeometry(4.5,.36),lit(canTex(1024,82,(c,w,h)=>{c.fillStyle='#f6f1e4';c.fillRect(0,0,w,h);c.fillStyle=NVC.redS;c.font='800 58px Rubik, sans-serif';c.textAlign='center';c.textBaseline='middle';try{c.letterSpacing='6px';}catch(_){}c.fillText('EMBASSY OF NORVALE',w/2,h/2+4);})));nm.position.set(0,3.28,hz+1.965);g.add(nm);
  const cr=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.4),new THREE.MeshLambertMaterial({transparent:true,alphaTest:.4,map:canTex(256,312,(c,w,h)=>{c.clearRect(0,0,w,h);norvCrest(c,w/2,h/2,290);})}));cr.position.set(0,8.74,hz+.16);cr.scale.setScalar(.62);g.add(cr);
  const bp=new THREE.Mesh(new THREE.PlaneGeometry(.56,.74),lit(canTex(384,508,(c,w,h)=>{const q=c.createLinearGradient(0,0,w,h);q.addColorStop(0,'#e8c878');q.addColorStop(.45,'#c39a48');q.addColorStop(.6,'#f2dc9c');q.addColorStop(1,'#a87c32');c.fillStyle=q;c.fillRect(0,0,w,h);c.strokeStyle='#6a4a18';c.lineWidth=5;c.strokeRect(14,14,w-28,h-28);for(const[a,b]of[[30,30],[w-30,30],[30,h-30],[w-30,h-30]]){c.fillStyle='#7a5a24';c.beginPath();c.arc(a,b,7,0,7);c.fill();}
    norvCrest(c,w/2,120,150,'#8a6424');c.fillStyle='#4a300c';c.textAlign='center';c.font='800 44px Rubik, sans-serif';c.fillText('Embassy',w/2,256);c.fillText('of Norvale',w/2,306);c.font='600 28px Rubik, sans-serif';c.fillText('Visas and enquiries',w/2,366);c.fillText('Please wipe your feet',w/2,404);c.font='italic 600 26px Rubik, sans-serif';c.fillText('Ski boots by the door',w/2,452);})));bp.position.set(2.28,1.62,hz+.075);g.add(bp);}
/* a spot in the building's own space, out in the world, before SHELLS exists */
const embAt=(r,x,z)=>[r.x+x*r.oz+z*r.ox,r.z-x*r.ox+z*r.oz];

/* ---- inside ---- */
const nvPoster=k=>canTex(256,360,(g,w,h)=>{const r=mulberry(k*17+5),T=[['EDELFIRN','Ski. Fall. Repeat.'],['KLARSEE','The water is colder than it looks'],['TINDAL PASS','Fourteen hairpins. One bakery'],['VARNHOLT','Come for the train, stay for the cheese']][k],S=[['#1f5a9a','#8cc4e0','#fbe3b8'],['#5a3a78','#e08a78','#fbd48a'],['#1d3a5c','#5f98b8','#dfeaf0'],['#7a2434','#d8705a','#f8cf86']][k];
  const tree=alps(g,w,h,r,{sky:S,rows:2,y:.60,wood:.70,trees:k===1?0:1});g.fillStyle=k===1?'#3f86a6':'#f4f8fb';g.fillRect(0,h*.72,w,h);
  if(k===0){g.strokeStyle='#9cbcd4';g.lineWidth=3;for(const d of[0,12]){g.beginPath();g.moveTo(40+d,h*.84);g.bezierCurveTo(110+d,h*.74,120+d,h*.82,150+d,h*.755);g.stroke();}g.fillStyle='#c8322a';g.save();g.translate(158,h*.735);g.rotate(.35);g.fillRect(-7,-22,14,20);g.fillStyle='#22283a';g.fillRect(-6,-4,12,14);g.fillStyle='#f2c49a';g.beginPath();g.arc(0,-29,7,0,7);g.fill();g.strokeStyle='#22283a';g.lineWidth=4;g.beginPath();g.moveTo(-24,14);g.lineTo(26,10);g.stroke();g.restore();}
  if(k===1){for(let i=0;i<26;i++){g.fillStyle='rgba(255,255,255,'+(.12+r()*.25)+')';g.fillRect(r()*w,h*(.73+r()*.11),20+r()*40,2);}g.fillStyle='#f4f1e6';g.beginPath();g.moveTo(126,h*.70);g.lineTo(126,h*.79);g.lineTo(168,h*.79);g.fill();g.fillStyle='#7a2434';g.fillRect(108,h*.80,64,8);}
  if(k===2){g.strokeStyle='#4a5058';g.lineWidth=9;g.lineJoin='round';g.beginPath();for(let i=0;i<7;i++)g.lineTo(i%2?198-i*9:52+i*10,h*(.85-i*.042));g.stroke();g.strokeStyle='#fff';g.lineWidth=1.4;g.setLineDash([6,5]);g.stroke();g.setLineDash([]);}
  if(k===3){g.fillStyle='#7a2434';g.fillRect(0,h*.79,w,20);g.fillStyle='#f0d060';for(let i=0;i<9;i++)g.fillRect(10+i*28,h*.80,18,9);g.fillStyle='#22283a';g.fillRect(0,h*.79+20,w,5);}
  g.fillStyle=NVC.deep;g.fillRect(0,h*.855,w,h*.145);g.fillStyle=NVC.yelS;g.textAlign='center';let s=36;g.font='italic 900 '+s+'px Rubik, sans-serif';while(g.measureText(T[0]).width>w-26)g.font='italic 900 '+(--s)+'px Rubik, sans-serif';g.fillText(T[0],w/2,h*.925);g.fillStyle='#fff';s=16;g.font='600 '+s+'px Rubik, sans-serif';while(g.measureText(T[1]).width>w-18)g.font='600 '+(--s)+'px Rubik, sans-serif';g.fillText(T[1],w/2,h*.973);});
/* a chalet the size of a hatbox, on whatever b is at */
function toyChalet(b,k){const B=(x0,y0,z0,x1,y1,z1,c)=>b.box(x0*k,y0*k,z0*k,x1*k,y1*k,z1*k,c,true),Q=(...a)=>b.quad(...a.slice(0,4).map(p=>p.map(v=>v*k)),a[4]);b.st(0);
  B(-3,0,-2.4,3,1.5,2.4,0xb8b0a2);B(-3,1.5,-2.4,3,3.5,2.4,0x6a4028);for(const s of[-1,1]){b.tri([-3*k,3.5*k,s*2.4*k],[3*k,3.5*k,s*2.4*k],[0,5.1*k,s*2.4*k],0x5e3722);b.tri([3*k,3.5*k,s*2.4*k],[-3*k,3.5*k,s*2.4*k],[0,5.1*k,s*2.4*k],0x5e3722);}
  for(const s of[-1,1]){Q([s*4.1,2.95,3.5],[s*4.1,2.95,-3.5],[0,5.2,-3.5],[0,5.2,3.5],0x4a2c1c);Q([s*4.1,2.95,-3.5],[s*4.1,2.95,3.5],[0,5.2,3.5],[0,5.2,-3.5],0x4a2c1c);Q([s*4.15,3.05,3.55],[s*4.15,3.05,-3.55],[0,5.5,-3.55],[0,5.5,3.55],0xffffff);Q([s*4.15,3.05,-3.55],[s*4.15,3.05,3.55],[0,5.5,3.55],[0,5.5,-3.55],0xffffff);for(const z of[-1,1]){const f=[[s*4.15,2.95,z*3.55],[0,5.2,z*3.55],[0,5.5,z*3.55],[s*4.15,3.1,z*3.55]];Q(...f,0xf2f6fa);Q(f[3],f[2],f[1],f[0],0xf2f6fa);}}
  B(-3.2,1.9,2.4,3.2,2.02,3.3,0x7a4c2c);for(let i=0;i<=12;i++)B(-3.2+i*.52,2.02,3.2,-3.1+i*.52,2.6,3.28,0x7a4c2c);B(-3.25,2.6,3.17,3.25,2.7,3.33,0x8a5a34);
  for(const x of[-1.9,0,1.9]){b.st(6);B(x-.35,2.35,2.41,x+.35,3.05,2.44,0xffcf7a);b.st(0);for(const s of[-1,1])B(x+s*.52-.15,2.3,2.41,x+s*.52+.15,3.1,2.46,NVC.red);}b.st(6);for(const x of[-1.9,1.9])B(x-.35,.55,2.41,x+.35,1.1,2.44,0xffcf7a);b.st(0);B(-.4,0,2.41,.4,1.15,2.45,0x3a2418);B(1.2,4.2,-1.2,1.8,6.0,-.6,0xa8a090);B(1.1,6.0,-1.3,1.9,6.15,-.5,0xffffff);}
const toySpruce=(b,x,z,h)=>{b.st(0);b.tube([x,0,z],[x,h*.2,z],h*.03,h*.03,5,0x4a3020);for(let k=0;k<4;k++){b.tube([x,h*(.12+k*.2),z],[x,h*(.44+k*.19),z],h*(.24-k*.045),h*.01,9,k%2?0x2c5a42:0x24503a,true);}b.tube([x,h*.82,z],[x,h*1.01,z],h*.07,0,7,0xffffff);};
function furnishEmbassy(b,g,r,rn){
  /* counter: pine front, maroon band, the crest in the middle, a rail of brass */
  b.st(4);b.box(-4,0,-4.45,4,1.02,-3.55,0x9a6a40);b.st(7);b.box(-4.12,1.02,-4.55,4.12,1.10,-3.42,0x5a3420,true);b.st(0);b.box(-4,.02,-3.55,4,.13,-3.53,0x5c1826);b.box(-4,.86,-3.55,4,.94,-3.525,NVC.red);b.shade(0,-3.7,8.9,2.2,.6);
  picMesh(g,canTex(160,196,(c,w,h)=>{c.fillStyle='#9a6a40';c.fillRect(0,0,w,h);norvCrest(c,w/2,h/2,176);}),.56,.68,0,.47,-3.52);
  /* on it: bell, ink pad and stamp, forms, a pen on a chain, two small flags, a snow globe */
  b.st(9);b.at(.75,1.10,-3.75,0);b.tube([0,0,0],[0,.02,0],.07,.07,14,0x2b2b2e,true);b.ball(0,.03,0,.055,0xd8b24a,.045);b.tube([0,.06,0],[0,.09,0],.008,.008,6,0xd8b24a,true);b.m=null;
  b.st(0);b.box(-.62,1.10,-4.05,-.34,1.13,-3.85,0x24282c);b.box(-.60,1.13,-4.03,-.36,1.135,-3.87,0x7a1f30);b.st(7);b.tube([-.20,1.10,-3.95],[-.20,1.15,-3.95],.05,.05,12,0x5a3420,true);b.tube([-.20,1.15,-3.95],[-.20,1.25,-3.95],.022,.028,10,0x7a4a2c,true);b.ball(-.20,1.26,-3.95,.032,0x7a4a2c);
  b.st(0);b.at(.15,1.10,-3.95,.12);for(let k=0;k<4;k++)b.box(-.12+k*.006,k*.004,-.17,.12+k*.006,.004+k*.004,.17,k===3?0xfdfaf0:0xe6dfcc);b.m=null;b.at(-1.6,1.10,-3.85,-.2);for(let k=0;k<5;k++)b.box(-.11,k*.006,-.15,.11,.006+k*.006,.15,k%2?NVC.red:0xf4efe0);b.m=null;
  for(const[x,c]of[[2.0,[NVC.red,NVC.yel,NVC.red]],[2.28,[0x243a5a,0xe8812a,0xefe8d6]]]){b.st(7);b.tube([x,1.10,-4.0],[x,1.13,-4.0],.05,.045,10,0x5a3420,true);b.st(9);b.tube([x,1.13,-4.0],[x,1.52,-4.0],.006,.006,5,0xd8b24a);b.st(0);c.forEach((q,k)=>b.box(x+.006+k*.07,1.37,-4.002,x+.076+k*.07,1.51,-3.998,q,true));}
  b.st(7);b.tube([3.0,1.10,-3.95],[3.0,1.15,-3.95],.09,.08,16,0x5a3420,true);b.st(0);b.at(3.0,1.15,-3.95,.4);b.box(-.06,0,-.06,.06,.012,.06,0xffffff);toyChalet(b,.011);b.m=null;{const gl=new THREE.Mesh(new THREE.SphereGeometry(.085,18,12),paneMat);gl.position.set(3.0,1.20,-3.95);g.add(gl);}
  /* the clerk, and a colleague with a very old computer */
  b.people.push(look(rn,{kind:'staff',top:0x7a2434,leg:0x24262c,hair:0xc9c4bd,skin:.12,x:0,z:-5.05,yaw:Math.PI,pose:3}),look(rn,{kind:'staff',top:0x7a2434,leg:0x24262c,x:-2.7,z:-5.05,yaw:Math.PI,pose:3}));
  b.at(-2.7,1.10,-4.05,Math.PI).st(0);b.box(-.2,0,-.2,.2,.28,.12,0xcfc8b4);b.box(-.2,.02,.12,.2,.05,.34,0xbdb6a2);b.st(6);b.box(-.16,.05,-.202,.16,.24,-.2,0x9fc0a8);b.m=null;
  /* filing drawers along the back, and the view everybody comes for */
  b.st(7);b.box(-5.4,0,-6.62,5.4,.98,-6.12,0x8a5c36);b.box(-5.5,.98,-6.64,5.5,1.04,-6.06,0x5a3420,true);for(let k=0;k<9;k++)for(const y of[.1,.54]){b.st(7);b.box(-5.3+k*1.18,y,-6.12,-4.24+k*1.18,y+.38,-6.10,0x9c6c42,true);b.st(9);b.cbox(-4.77+k*1.18,y+.2,-6.09,.2,.03,.03,0xd8b24a);}
  picMesh(g,canTex(1536,512,(c,w,h)=>{const q=mulberry(2);const tree=alps(c,w,h,q,{sky:['#33558e','#8fb4d2','#f3cfa6'],rows:3,y:.58,wood:.80});
    c.fillStyle='#dfe9f1';c.fillRect(0,h*.82,w,h);const l=c.createLinearGradient(0,h*.84,0,h);l.addColorStop(0,'#7fa9c4');l.addColorStop(1,'#456f92');c.fillStyle=l;c.beginPath();c.ellipse(w*.60,h*.965,w*.33,h*.115,0,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;for(let k=0;k<14;k++){const y=h*(.88+q()*.1),x=w*(.42+q()*.3);c.beginPath();c.moveTo(x,y);c.lineTo(x+40+q()*70,y);c.stroke();}
    for(let k=0;k<11;k++){const x=w*(.06+q()*.30)+(k>7?w*.56:0),y=h*(.855+q()*.06),s=17+q()*9;c.fillStyle='#b8b0a2';c.fillRect(x-s,y-s*.55,s*2,s*.55);c.fillStyle='#5e3722';c.fillRect(x-s,y-s*1.2,s*2,s*.66);c.beginPath();c.moveTo(x-s,y-s*1.2);c.lineTo(x,y-s*1.8);c.lineTo(x+s,y-s*1.2);c.fill();c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(x-s*1.35,y-s*1.02);c.lineTo(x,y-s*1.85);c.lineTo(x+s*1.35,y-s*1.02);c.stroke();c.fillStyle='#ffd27a';for(const u of[-.5,.15])c.fillRect(x+s*u,y-s*1.02,s*.32,s*.34);}
    for(let k=0;k<26;k++)tree(w*q(),h*(.93+q()*.09),h*(.10+q()*.09),q()<.5?'#1f4038':'#2b5244');
    c.fillStyle='rgba(255,255,255,.92)';c.textAlign='right';c.font='italic 800 30px Rubik, sans-serif';c.fillText('Varnholt and the Edelfirn, early spring',w-28,h-22);}),7.4,2.45,0,2.72,-6.60);
  b.st(7);for(const x of[-3.76,3.76])b.box(x-.07,1.43,-6.67,x+.07,4.01,-6.55,0x5a3420,true);for(const y of[1.43,3.94])b.box(-3.83,y,-6.67,3.83,y+.08,-6.55,0x5a3420,true);
  /* now serving */
  b.st(0);b.box(5.0,2.55,-6.66,7.2,3.5,-6.56,0x24262c,true);picMesh(g,canTex(384,160,(c,w,h)=>{c.fillStyle='#14161a';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#e8dcc2';c.font='700 34px Rubik, sans-serif';c.fillText('NOW SERVING',w/2,50);c.fillStyle='#ff9a3a';c.font='900 74px Rubik, sans-serif';c.fillText('0004',w/2,124);}),2.08,.86,6.1,3.02,-6.55);
  picMesh(g,canTex(384,300,(c,w,h)=>{c.fillStyle='#f7f1e2';c.fillRect(0,0,w,h);c.fillStyle=NVC.redS;c.fillRect(0,0,w,58);c.fillStyle='#fff';c.textAlign='center';c.font='800 34px Rubik, sans-serif';c.fillText('BEFORE YOU GO',w/2,42);c.fillStyle='#2a2430';c.textAlign='left';c.font='600 25px Rubik, sans-serif';['Speeds are in km/h, as here','Keep left, as here','Mind the drop, unlike here','Fondue is a sharing dish','Cows have right of way'].forEach((t,k)=>{c.fillText('•  '+t,26,100+k*42);});}),1.35,1.05,6.1,1.82,-6.55);
  /* rug down the middle with the flag's colours */
  b.st(0);b.box(-1.15,.031,-3.0,1.15,.040,5.7,NVC.red,true);for(const s of[-1,1])b.box(s*1.0-.05,.040,-3.0,s*1.0+.05,.043,5.7,NVC.yel,true);
  /* waiting: chairs down the left, a table of old magazines, somebody who's been here a while */
  for(let k=0;k<5;k++)b.chair(-8.0,-1.9+k*.92,-Math.PI/2,0x7a4a2c);b.at(-6.3,0,.0,0).st(7);b.box(-.38,.40,-.75,.38,.45,.75,0x9a6a42,true);for(const x of[-.32,.32])for(const z of[-.68,.68])b.box(x-.03,0,z-.03,x+.03,.40,z+.03,0x6a4428);b.st(0);for(const[x,z,a,c]of[[-.1,-.4,.2,NVC.red],[.12,-.1,-.3,0x2f6a8a],[-.08,.32,.5,0xe8dcc2],[.1,.45,-.1,0x3a6a4a]]){const m=b.m;b.at(-6.3+x,.45,z,a);b.box(-.12,0,-.16,.12,.012,.16,c);b.m=m;}b.shade(0,0,1.5,2.2,.5);b.m=null;b.solid(-6.3,0,.4,.76);
  b.people.push(look(rn,{kind:'coat',x:-8.0+.06,y:-.01,z:-1.9+.92*4,yaw:-Math.PI/2,pose:11}));
  /* and two more either side of the window, looking in */
  for(const x of[-6.4,-5.4])b.chair(x,6.0,0,0x7a4a2c);
  [0,1].forEach(k=>{picMesh(g,nvPoster(k),1.05,1.48,-8.61,2.15,-1.3+k*2.3,Math.PI/2);b.st(7);const z=-1.3+k*2.3;b.box(-8.66,1.37,z-.57,-8.62,2.93,z+.57,0x3a2a1e,true);});
  /* right: posters, skis and sticks crossed on the wall, a tiled stove */
  [2,3].forEach((k,i)=>{const z=.2+i*2.6;picMesh(g,nvPoster(k),1.05,1.48,8.61,2.15,z,-Math.PI/2);b.st(7);b.box(8.62,1.37,z-.57,8.66,2.93,z+.57,0x3a2a1e,true);});
  for(const s of[-1,1]){const z=-2.2;b.st(7);const A=[8.56,1.15,z-s*.55],B=[8.56,3.45,z+s*.55];b.tube(A,B,.045,.045,6,s>0?0xb8783a:0xa86a30);b.tube(B,[8.44,3.62,z+s*.62],.045,.02,6,0xb8783a,true);b.st(9);b.tube([8.50,1.2,z-s*.85],[8.50,2.7,z+s*.35],.012,.012,5,0x3a3a3a);b.tube([8.50,1.33,z-s*.75],[8.50,1.35,z-s*.735],.07,.07,10,0x3a3a3a);}
  b.at(7.75,0,-4.9,0);b.st(8);b.box(-.6,0,-.5,.6,.25,.5,0x6a6258);b.box(-.52,.25,-.42,.52,2.1,.42,0x3f7a6a);b.box(-.58,2.1,-.48,.58,2.22,.48,0x356a5c);b.st(9);b.box(-.3,.55,.42,.3,1.0,.46,0x24262a);b.st(6);b.box(-.22,.62,.46,.22,.92,.465,0xff9a3c);b.st(9);b.tube([0,2.2,0],[0,IH,0],.09,.09,10,0x2b2b2e);b.shade(0,0,2.2,2.0,.55);b.m=null;b.solid(7.75,-4.9,.6,.55);
  /* the chalet under glass */
  {const x=5.2,z=1.4;b.at(x,0,z,0).st(4);b.box(-.75,0,-.65,.75,.86,.65,0x9a6a40);b.st(7);b.box(-.82,.86,-.72,.82,.92,.72,0x5a3420,true);b.st(0);b.box(-.74,.92,-.64,.74,.97,.64,0xffffff);b.m=null;b.at(x,.97,z,-.75);toyChalet(b,.115);b.m=null;for(const[u,v,h]of[[-.6,-.4,.42],[-.62,.1,.30],[.6,-.45,.38],[.62,.3,.26],[-.2,-.55,.34],[-.5,.5,.22]]){b.at(x+u,.97,z+v,0);toySpruce(b,0,0,h);b.m=null;}
   b.st(9);for(const s of[-1,1])for(const t of[-1,1])b.tube([x+s*.74,.92,z+t*.64],[x+s*.74,1.95,z+t*.64],.012,.012,5,0xd8b24a);b.box(x-.76,1.95,z-.66,x+.76,1.97,z-.63,0xd8b24a,true);b.box(x-.76,1.95,z+.63,x+.76,1.97,z+.66,0xd8b24a,true);b.box(x-.76,1.95,z-.66,x-.73,1.97,z+.66,0xd8b24a,true);b.box(x+.73,1.95,z-.66,x+.76,1.97,z+.66,0xd8b24a,true);
   for(const s of[-1,1]){g.add(glassMesh(1.48,1.03,x,1.435,z+s*.645,0),glassMesh(1.28,1.03,x+s*.745,1.435,z,Math.PI/2));}b.shade(x,z,2.6,2.4,.6);b.solid(x,z,.82,.72);
   picMesh(g,canTex(320,96,(c,w,h)=>{c.fillStyle='#c39a48';c.fillRect(0,0,w,h);c.fillStyle='#3a2408';c.textAlign='center';c.font='800 32px Rubik, sans-serif';c.fillText('Chalet, Edelfirn',w/2,42);c.font='600 23px Rubik, sans-serif';c.fillText('One fiftieth. Not for sale',w/2,76);}),.6,.18,x,.62,z+.66);}
  b.plant(-8.1,5.9,1.3,rn);b.plant(8.1,5.9,1.3,rn);for(const x of[-2.6,0,2.6])b.pendant(x,-3.95,2.45,NVC.red);for(const x of[-5.6,5.2])b.pendant(x,1.4,2.75,0xd8b24a);
}
