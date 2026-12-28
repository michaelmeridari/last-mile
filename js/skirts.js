/* ---------- skirts ----------
   A skirt goes in the legs slot: it's an entry at the end of TROUSERS (style.js) with skirt:{...}, and b and f say what's worn
   underneath, which is always something. The cloth is one mesh in the courier's own space, hung from the hips and worked out
   again for every picture it's in:
     each row is a ring square to the way the legs run at that distance from the hips (straight down on foot, along the thighs
     and down again over the knees when you're sat), as wide as the cut of the skirt or as whatever the legs need, whichever is
     more. Cloth that isn't used up going round the legs hangs in folds, so they flatten as the stride opens and come back after.
     The hem is on a spring (it lags, swings on and settles), it turns a little after you do and flies out when you spin.
     Astride something (c.skA: 1 a bike, 2 a horse, 3 anything else, and -1 is down on your haunches with nothing under you) it's hitched up in the lap and lies over each thigh instead.
   courierLegs() only marks it as wanting doing; that happens in scene.onBeforeRender, once a frame, and not for anybody the
   camera can't see. For a figure drawn or baked some other way call skirtNow(c) first.
   Who sells what is nv, as for everything else: none Fettle & Thread, o Firn & Fjell, k Purl & Ply, s Edge & Wedge, d Dalmalio.
     skirtsFor('m')  the places in TROUSERS of the ones a shop with that letter should sell, for a rail or a list
   Looks are saved and sent as places in TROUSERS, so only ever add to the end of SKIRTS, and never put trousers after them: a country that comes after those
   brings its skirts in with its own trousers instead, as Yunhai does (ykTrousers, js/yu/yukit.js)
   without adding them after the skirts too. */
const skC=(r,g,b)=>new THREE.Color(r,g,b);
/* f(t) colours a leg t metres down from the hip (knee .45, boots from .63). Shorts to begin with, whatever comes after */
const SKIRTS=(()=>{const C=skC,blk=C(.070,.068,.078),skin=()=>C_SKIN,sock=(c,c2)=>t=>t>.545?t<.565?c2||c:c:null;
  /* bare legs: the skin colour belongs to courier.js, which comes later */
  const bare=(short,ex)=>(t,x,z,A)=>t<.27?short:ex&&ex(t)||skin();
  return[
  /* Fettle & Thread, Aldbury */
  {n:'Denim A-line',p:38,d:'With pockets. Real ones. Tell everybody',w:1,b:C(.13,.13,.16),f:bare(C(.13,.13,.16),sock(C(.82,.80,.74),C(.74,.20,.17))),ts:[.27,.545,.565],skirt:{k:'denim',L:.53,R:.262,fu:1.10,nf:7,st:.8,c:C(.235,.325,.475)}},
  {n:'Tartan kilt',p:65,d:'The pin is only decorative. So far',w:2,b:C(.10,.12,.15),f:sock(C(.62,.13,.13),C(.88,.74,.28)),ts:[.545,.565],skirt:{k:'kilt',L:.50,R:.245,fu:1.12,nf:0,pl:28,flat:.80,st:.75,c:C(.10,.22,.20)}},
  {n:'Button-through cord',p:42,d:'Swishes as you walk. It can\'t be helped',w:2,b:C(.235,.10,.095),ts:[],skirt:{k:'cord',L:.60,R:.255,fu:1.10,nf:7,st:.7,c:C(.70,.47,.17)}},
  {n:'Pleated midi',p:48,d:'Please don\'t ask who does the ironing',w:1,b:C(.095,.085,.105),ts:[],skirt:{k:'pleat',L:.66,R:.268,fu:1.20,nf:0,pl:32,flat:0,st:.25,sh:22,sp:.12,c:C(.50,.24,.36)}},
  {n:'Leather biker skirt',p:98,d:'Five zips. One of them does something',w:2,b:blk,ts:[],skirt:{k:'biker',L:.44,R:.218,fu:1.03,nf:5,st:1,sh:24,sp:.20,c:C(.082,.078,.086)}},
  {n:'Tiered cotton',p:36,d:'Three skirts for the price of one',w:1,b:C(.88,.85,.78),f:bare(C(.88,.85,.78)),ts:[.27],skirt:{k:'tiers',L:.72,R:.315,fu:1.42,nf:13,st:.2,tier:[.24,.47],c:C(.16,.24,.40)}},
  /* Norvale */
  {n:'Embroidered felt skirt',p:88,d:'Flowers by hand, wool by sheep',w:4,nv:'ok',b:C(.32,.30,.29),ts:[],skirt:{k:'felt',L:.62,R:.290,fu:1.14,nf:8,st:.7,c:C(.17,.24,.21)}},
  {n:'Chunky knitted skirt',p:72,d:'Somebody unpicked a very big jumper',w:4,nv:'ok',b:C(.28,.25,.25),ts:[],skirt:{k:'knit',L:.60,R:.225,fu:1.04,nf:6,st:.6,puff:.0035,c:C(.56,.21,.24)}},
  {n:'Quilted down skirt',p:115,d:'A duvet with ambitions',w:5,nv:'os',b:C(.11,.11,.14),ts:[],skirt:{k:'down',L:.56,R:.262,fu:1.0,nf:0,st:1,quilt:.080,puff:.0135,sh:30,sp:.22,c:C(.30,.13,.27)}},
  {n:'Dirndl and apron',p:98,d:'Which side the bow goes on is your own business',w:3,nv:'o',b:C(.90,.88,.82),ts:[],skirt:{k:'dirndl',L:.68,R:.310,fu:1.34,nf:12,st:.4,c:C(.10,.26,.20)}},
  {n:'Snowflake midi',p:78,d:'No two alike, apart from the ones that are',w:3,nv:'ok',b:C(.80,.82,.86),ts:[],skirt:{k:'snow',L:.70,R:.300,fu:1.26,nf:10,st:.4,c:C(.14,.24,.44)}},
  /* Dalmalio */
  {n:'Lemon sundress skirt',p:34,d:'Smells of summer. Wasps agree',w:0,nv:'m',b:C(.93,.92,.88),f:bare(C(.93,.92,.88)),ts:[.27],skirt:{k:'lemon',L:.66,R:.325,fu:1.40,nf:11,st:0,c:C(.93,.94,.90)}},
  {n:'Striped linen wrap',p:40,d:'Creases if you so much as look at it',w:0,nv:'m',b:C(.88,.85,.77),f:bare(C(.88,.85,.77)),ts:[.27],skirt:{k:'wrap',L:.70,R:.275,fu:1.16,nf:7,st:.35,c:C(.90,.87,.78)}},
  {n:'White broderie skirt',p:46,d:'Mostly holes, beautifully arranged',w:0,nv:'m',b:C(.95,.94,.91),f:bare(C(.95,.94,.91)),ts:[.27],skirt:{k:'brod',L:.60,R:.300,fu:1.34,nf:11,st:.15,c:C(.95,.945,.92)}},
  {n:'Terracotta maxi',p:44,d:'Same colour as the roofs, and nearly as long',w:1,nv:'m',b:C(.55,.27,.17),f:bare(C(.55,.27,.17)),ts:[.27],skirt:{k:'terra',L:.78,R:.345,fu:1.44,nf:14,st:.1,tier:[.25,.51],c:C(.74,.36,.21)}},
  {n:'Blue tile skirt',p:52,d:'Do not grout',w:0,nv:'m',b:C(.92,.92,.92),f:bare(C(.92,.92,.92)),ts:[.27],skirt:{k:'tile',L:.68,R:.305,fu:1.28,nf:10,st:.2,c:C(.90,.92,.94)}},...TH_SKIRTS(C,bare)];})();
/* what style.js adds to the end of its list */
const skirtTrousers=T=>SKIRTS.map(({n,p,d,...o})=>T(n,p,d,{fat:.90,d:o.b,belt:o.skirt.c,...o,ts:[.16,...o.ts]}));
const skirtsFor=q=>TROUSERS.map((t,i)=>i).filter(i=>{const t=TROUSERS[i];return t.skirt&&(q?!!t.nv&&t.nv.includes(q):!t.nv);});

/* ---- the cloth itself, painted: 1024 across is all the way round, with the back seam at the edges and the front in the middle;
   512 down is hips to hem. X and Y are pixels a metre, about, so things come out the right shape halfway down ---- */
const skCss=(c,k)=>{k=k===undefined?1:k;const q=v=>Math.round(clamp(v*k,0,1)*255);return'rgb('+q(c.r)+','+q(c.g)+','+q(c.b)+')';};
const skTile=(g,w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return g.createPattern(c,'repeat');};
const SKPAINT={
  /* a thread's worth of up and down over plain colour */
  cloth(g,w,h,c,a){g.fillStyle=skCss(c);g.fillRect(0,0,w,h);const r=mulberry(9),n=a||.05;g.fillStyle=skTile(g,64,64,q=>{for(let y=0;y<64;y++)for(let x=0;x<64;x++){const v=((x+y)&1?.5:0)+r()*.8;q.fillStyle='rgba('+(v>.65?'255,255,255':'0,0,0')+','+(Math.abs(v-.65)*n*2).toFixed(3)+')';q.fillRect(x,y,1,1);}});g.fillRect(0,0,w,h);},
  stitch(g,L,c,lw,d){g.save();g.strokeStyle=c;g.lineWidth=lw||2;g.setLineDash(d||[7,4]);g.lineJoin='round';g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.restore();},
  /* the shadow along a gathered seam, or under an edge */
  shade(g,x,y,w,h,a0,a1,side){const q=side?g.createLinearGradient(x,0,x+w,0):g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'rgba(0,0,0,'+a0+')');q.addColorStop(1,'rgba(0,0,0,'+a1+')');g.fillStyle=q;g.fillRect(x,y,w,h);},
  petals(g,x,y,r,n,c,rot,k){g.fillStyle=c;for(let i=0;i<n;i++){const a=(rot||0)+i/n*6.28318;g.beginPath();g.ellipse(x+Math.cos(a)*r*.58,y+Math.sin(a)*r*.58,r*.50,r*(k||.30),a,0,6.3);g.fill();}},
  leaf(g,x,y,l,a,c,k){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.5,-l*(k||.34),l,0);g.quadraticCurveTo(l*.5,l*(k||.34),0,0);g.fill();g.restore();},
  denim(g,w,h,S){const P=SKPAINT,o='#d08a3c';P.cloth(g,w,h,S.c,.06);g.fillStyle=skTile(g,8,8,q=>{q.strokeStyle='rgba(255,255,255,.13)';q.lineWidth=1.3;for(const d of[-8,-4,0,4,8]){q.beginPath();q.moveTo(d,8);q.lineTo(d+8,0);q.stroke();}});g.fillRect(0,0,w,h);
    for(const x of[w*.5-120,w*.5+120,60,w-60]){const q=g.createRadialGradient(x,h*.45,10,x,h*.45,150);q.addColorStop(0,'rgba(200,218,240,.24)');q.addColorStop(1,'rgba(200,218,240,0)');g.fillStyle=q;g.fillRect(0,0,w,h);}
    for(const x of[w*.25,w*.75,w*.5]){P.shade(g,x-7,0,7,h,0,.20,1);P.stitch(g,[[x+6,0],[x+6,h]],o,2);if(x===w*.5)P.stitch(g,[[x-9,0],[x-9,h]],o,2);}
    /* patch pockets behind, scoops in front */
    for(const s of[-1,1]){const c=s<0?w*.875:w*.125,k=54,y0=52,y1=212,L=[[c-k,y0],[c-k,y1-26],[c,y1],[c+k,y1-26],[c+k,y0]];g.fillStyle='rgba(10,20,40,.16)';g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0]+3,p[1]+5):g.moveTo(p[0]+3,p[1]+5));g.fill();g.fillStyle=skCss(S.c,1.10);g.beginPath();L.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill();P.stitch(g,L.concat([L[0]]),o,2.2);P.stitch(g,[[c-k,y0+12],[c+k,y0+12]],o,2);P.stitch(g,[[c-k+12,y0+66],[c,y0+88],[c+k-12,y0+66]],o,2);
      const b=[[w*.5+s*70,0],[w*.5+s*78,50],[w*.5+s*104,86],[w*.5+s*150,106],[w*.5+s*214,112],[w*.5+s*250,112]];P.stitch(g,b,'rgba(10,16,34,.75)',5,[]);P.stitch(g,b.map(([x,y])=>[x-s*2,y+8]),o,2.2);}
    P.stitch(g,[[0,h-24],[w,h-24]],o,2.4);P.stitch(g,[[0,h-18],[w,h-18]],o,1.6);P.shade(g,0,h-28,w,4,.18,0);g.fillStyle='rgba(225,234,246,.45)';g.fillRect(0,h-5,w,5);},
  kilt(g,w,h,S){const P=SKPAINT,q=128;const band=(d,s)=>{const f=(a,b,c)=>{d.fillStyle=c;s?d.fillRect(0,a,q,b):d.fillRect(a,0,b,q);};f(0,q,s?'rgba(16,52,46,1)':'rgba(0,0,0,0)');};
    g.fillStyle=skTile(g,q,q,d=>{d.fillStyle='#12403a';d.fillRect(0,0,q,q);const set=[[0,34,'14,30,62'],[52,6,'196,40,42'],[64,30,'20,74,56'],[76,5,'226,190,84'],[100,28,'14,30,62'],[112,5,'196,40,42']];for(const[a,b,c]of set){d.fillStyle='rgba('+c+',.92)';d.fillRect(a,0,b,q);}
      for(const[a,b,c]of set){for(let y=a;y<a+b;y++){d.fillStyle='rgba('+c+',.62)';d.fillRect(0,y,q,1);}}
      for(let y=0;y<q;y++)for(let x=(y&3);x<q;x+=4){d.fillStyle='rgba(0,0,0,.13)';d.fillRect(x,y,2,1);}});g.fillRect(0,0,w,h);
    /* the pleats run from one edge of the apron right round the back to the other */
    const k=S.pl,f=S.flat/6.28318;for(let i=0;i<k;i++){const u=i/k,a=Math.abs(u-.5);if(a<f)continue;const x=u*w;P.shade(g,x,0,w/k*.55,h,.34,0,1);P.shade(g,x-3,0,3,h,.0,.5,1);}
    /* the top apron: a fringed edge down the right */
    const x=w*(.5+f*.62);P.shade(g,x,0,20,h,.42,0,1);const r=mulberry(4);for(let y=0;y<h;y+=4){g.strokeStyle=['#12403a','#0e1e3e','#c42a2c','#1a5a46'][Math.floor(r()*4)];g.lineWidth=2;g.beginPath();g.moveTo(x-2,y);g.lineTo(x+9+r()*5,y+3+r()*3);g.stroke();}g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x-4,0,2,h);P.shade(g,0,h-9,w,9,0,.28);},
  cord(g,w,h,S){const P=SKPAINT;P.cloth(g,w,h,S.c,.05);g.fillStyle=skTile(g,8,8,q=>{const l=q.createLinearGradient(0,0,8,0);l.addColorStop(0,'rgba(40,18,0,.42)');l.addColorStop(.22,'rgba(40,18,0,.10)');l.addColorStop(.55,'rgba(255,230,180,.20)');l.addColorStop(1,'rgba(40,18,0,.30)');q.fillStyle=l;q.fillRect(0,0,8,8);});g.fillRect(0,0,w,h);
    const m=w*.5,t='#5e3a10';P.shade(g,m+22,0,9,h,.36,0,1);g.fillStyle='rgba(255,225,170,.10)';g.fillRect(m-22,0,44,h);P.stitch(g,[[m+19,0],[m+19,h]],t,2);P.stitch(g,[[m-19,0],[m-19,h]],t,2);
    for(const s of[-1,1]){const c=m+s*132,k=58,y0=92,y1=236,L=[[c-k,y0],[c-k,y1-22],[c-k+22,y1],[c+k-22,y1],[c+k,y1-22],[c+k,y0]];g.fillStyle='rgba(40,18,0,.30)';g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0]+3,p[1]+5):g.moveTo(p[0]+3,p[1]+5));g.fill();g.save();g.beginPath();L.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.clip();g.fillStyle=skCss(S.c,1.05);g.fillRect(c-k,y0,k*2,y1-y0);g.fillStyle=skTile(g,8,8,q=>{const l=q.createLinearGradient(0,0,8,0);l.addColorStop(0,'rgba(40,18,0,.42)');l.addColorStop(.55,'rgba(255,230,180,.20)');l.addColorStop(1,'rgba(40,18,0,.30)');q.fillStyle=l;q.fillRect(0,0,8,8);});g.fillRect(c-k,y0,k*2,y1-y0);g.restore();P.stitch(g,L.concat([L[0]]),t,2);P.stitch(g,[[c-k,y0+16],[c+k,y0+16]],t,2);}
    for(const x of[w*.25,w*.75])P.shade(g,x-5,0,5,h,0,.28,1);P.stitch(g,[[0,h-22],[w,h-22]],t,2);},
  pleat(g,w,h,S){const P=SKPAINT;P.cloth(g,w,h,S.c,.035);const k=S.pl;for(let i=0;i<k;i++){const x=i/k*w,q=g.createLinearGradient(x,0,x+w/k,0);q.addColorStop(0,'rgba(20,0,14,.50)');q.addColorStop(.16,'rgba(20,0,14,.16)');q.addColorStop(.55,'rgba(255,214,232,.02)');q.addColorStop(.93,'rgba(255,214,232,.26)');q.addColorStop(1,'rgba(255,214,232,.10)');g.fillStyle=q;g.fillRect(x,0,w/k+.5,h);}
    g.fillStyle='rgba(255,214,232,.16)';g.fillRect(0,h-13,w,2);P.shade(g,0,h-7,w,7,0,.22);},
  biker(g,w,h,S){const P=SKPAINT;g.fillStyle=skCss(S.c);g.fillRect(0,0,w,h);const r=mulberry(21);for(let i=0;i<2600;i++){g.fillStyle='rgba('+(r()<.5?'255,250,255':'0,0,0')+','+(.02+r()*.05).toFixed(3)+')';const x=r()*w,y=r()*h;g.beginPath();g.ellipse(x,y,2+r()*5,1+r()*3,r()*3,0,6.3);g.fill();}
    const seam=(L)=>{P.stitch(g,L,'rgba(0,0,0,.75)',4,[]);P.stitch(g,L.map(([x,y])=>[x+4,y]),'rgba(190,186,200,.34)',1.6,[5,3]);};for(const x of[w*.25,w*.75,2])seam([[x,0],[x,h]]);for(const s of[-1,1])seam([[w*.5+s*190,0],[w*.5+s*150,h*.42],[w*.5+s*176,h]]);
    /* quilted over the hips */
    for(const s of[-1,1]){for(let y=84;y<250;y+=18)P.stitch(g,[[w*.5+s*198,y],[w*.5+s*250,y]],'rgba(0,0,0,.6)',4,[]);}
    /* the zip that does nothing, slantwise, and one that does */
    const zip=(x0,y0,x1,y1)=>{const l=Math.hypot(x1-x0,y1-y0),a=Math.atan2(y1-y0,x1-x0);g.save();g.translate(x0,y0);g.rotate(a);g.fillStyle='rgba(0,0,0,.8)';g.fillRect(0,-8,l,16);g.fillStyle='#8c8e96';g.fillRect(2,-3.5,l-4,7);g.fillStyle='#d9dbe2';for(let d=3;d<l-3;d+=6)g.fillRect(d,-3.5,3,7);g.restore();};
    zip(w*.5-24,0,w*.5-86,h);zip(w*.5+76,96,w*.5+146,62);zip(w*.5-168,150,w*.5-112,172);P.stitch(g,[[0,h-16],[w,h-16]],'rgba(190,186,200,.30)',1.6,[5,3]);P.shade(g,0,h-6,w,6,0,.5);},
  sprig(g,x,y,s,r,cols){const P=SKPAINT,a=r()*6.3;P.leaf(g,x,y,s*1.25,a+.5,cols[2]);P.leaf(g,x,y,s*1.1,a+2.8,cols[2]);P.petals(g,x,y,s*.72,5,cols[r()<.62?0:1],a);g.fillStyle=cols[3];g.beginPath();g.arc(x,y,s*.20,0,6.3);g.fill();},
  tiers(g,w,h,S){const P=SKPAINT,r=mulberry(31);P.cloth(g,w,h,S.c,.05);for(let j=0;j<17;j++)for(let i=0;i<25;i++){const x=(i+(j&1)*.5+.25+(r()-.5)*.35)*w/25,y=(j+.4+(r()-.5)*.4)*h/17;P.sprig(g,x,y,10+r()*4,r,['#f3e8cf','#dd6f5c','#7f9c86','#e8b04a']);if(r()<.5){g.fillStyle='rgba(243,232,207,.7)';g.beginPath();g.arc(x+20,y+12,1.8,0,6.3);g.fill();}}
    for(const t of S.tier){const y=t/S.L*h;P.gather(g,w,y,34,r);P.stitch(g,[[0,y-4],[w,y-4]],'rgba(243,232,207,.55)',1.6,[4,3]);}P.lace(g,w,h,'#f3e8cf',11,26);},
  gather(g,w,y,d,r){SKPAINT.shade(g,0,y,w,9,.42,0);for(let x=0;x<w;x+=5+r()*6){const l=d*(.4+r()*.8),q=g.createLinearGradient(0,y,0,y+l);q.addColorStop(0,'rgba(0,0,0,.30)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x,y,1.8+r()*1.5,l);}},
  lace(g,w,h,c,d,n){const k=Math.round(w/n);g.fillStyle=c;g.fillRect(0,h-d,w,d);for(let i=0;i<k;i++){const x=(i+.5)*w/k;g.beginPath();g.arc(x,h-d,w/k*.5,Math.PI,0);g.fill();}g.fillStyle='rgba(0,0,0,.34)';for(let i=0;i<k;i++){g.beginPath();g.arc((i+.5)*w/k,h-d-1,2.2,0,6.3);g.fill();g.beginPath();g.arc((i+1)*w/k,h-d+5,1.4,0,6.3);g.fill();}},
  felt(g,w,h,S){const P=SKPAINT,r=mulberry(12);P.cloth(g,w,h,S.c,.03);for(let i=0;i<3000;i++){g.strokeStyle='rgba('+(r()<.5?'220,235,220':'0,0,0')+',.05)';const x=r()*w,y=r()*h,a=r()*6.3;g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*7,y+Math.sin(a)*7);g.stroke();}
    /* a garland all round, eight repeats, sewn in wool */
    const n=8,W_=w/n,y0=h-104,red='#c63a34',cr='#f1e9d6',gd='#e2ad3d',lf='#8fb07a',bl='#7fa9cf';
    const vine=q=>y0+16*Math.sin(q/W_*6.28318);g.strokeStyle=lf;g.lineWidth=3.4;g.beginPath();for(let x=0;x<=w;x+=6)x?g.lineTo(x,vine(x)):g.moveTo(x,vine(x));g.stroke();
    for(let i=0;i<n*8;i++){const x=(i+.5)*W_/8;P.leaf(g,x,vine(x),17,(i&1?1:-1)*(.9+.2*(i%3)),lf);}
    for(let i=0;i<n;i++){const x=(i+.25)*W_,y=vine(x)+2;P.petals(g,x,y,25,6,red,.3,.34);P.petals(g,x,y,13,6,'#8e2220',.8,.3);g.fillStyle=gd;g.beginPath();g.arc(x,y,5,0,6.3);g.fill();
      const a=(i+.75)*W_,b=vine(a)-2;P.petals(g,a,b,24,8,cr,0,.22);P.petals(g,a,b,14,8,'#ffffff',.39,.22);for(let q=0;q<6;q++){g.fillStyle=gd;g.beginPath();g.arc(a+Math.cos(q*1.047)*3.6,b+Math.sin(q*1.047)*3.6,2.3,0,6.3);g.fill();}
      const c=(i+.5)*W_;P.petals(g,c,vine(c)-26,11,5,bl,i,.32);g.fillStyle=gd;g.beginPath();g.arc(c,vine(c)-26,2.6,0,6.3);g.fill();P.petals(g,i*W_+2,vine(i*W_)+27,11,5,bl,i,.32);g.fillStyle=gd;g.beginPath();g.arc(i*W_+2,vine(i*W_)+27,2.6,0,6.3);g.fill();}
    P.stitch(g,[[0,y0-46],[w,y0-46]],cr,3,[9,7]);P.stitch(g,[[0,y0-54],[w,y0-54]],red,3,[3,13]);
    /* scallops of red along the bottom, and blanket stitch */
    const k=40;g.fillStyle=red;g.fillRect(0,h-15,w,15);for(let i=0;i<k;i++){g.beginPath();g.arc((i+.5)*w/k,h-15,w/k*.5,Math.PI,0);g.fill();}g.strokeStyle=cr;g.lineWidth=2;for(let i=0;i<k;i++){g.beginPath();g.moveTo((i+.5)*w/k,h);g.lineTo((i+.5)*w/k,h-14);g.stroke();}},
  knit(g,w,h,S){const P=SKPAINT;g.fillStyle=skCss(S.c,.80);g.fillRect(0,0,w,h);const hi=skCss(S.c,1.22),md=skCss(S.c,1.0),lo=skCss(S.c,.50);
    /* every stitch a little V */
    const V=(x,y,s,c,c2)=>{for(const q of[-1,1]){g.strokeStyle=q<0?c:c2;g.lineWidth=s*.56;g.lineCap='round';g.beginPath();g.moveTo(x+q*s*.52,y-s*.36);g.lineTo(x+q*s*.16,y+s*.40);g.stroke();}};
    const s=10.667;for(let i=0;i<96;i++)for(let j=0;j<Math.ceil(h/8);j++)V((i+.5)*s,j*8,s*.84,md,skCss(S.c,.90));
    /* twelve cables, each two fat strands going over and under */
    for(let c=0;c<12;c++){const m=(c+.5)*w/12;g.fillStyle=lo;g.fillRect(m-29,0,58,h);for(let y=-20;y<h+20;y+=3){const t=y/88*6.28318;for(const q of[0,1]){const a=t+q*3.14159,z=Math.cos(a),x=m+Math.sin(a)*13;if(z>0)continue;g.fillStyle=skCss(S.c,.72);g.beginPath();g.ellipse(x,y,12,5,0,0,6.3);g.fill();}for(const q of[0,1]){const a=t+q*3.14159,z=Math.cos(a),x=m+Math.sin(a)*13;if(z<=0)continue;g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.ellipse(x,y+2,14.5,5,0,0,6.3);g.fill();g.fillStyle=(Math.floor(y/9)&1)?hi:md;g.beginPath();g.ellipse(x,y,12.5,4.5,0,0,6.3);g.fill();g.fillStyle='rgba(255,235,225,.16)';g.beginPath();g.ellipse(x-3,y,5,3,0,0,6.3);g.fill();}}}
    /* a deep rib at the bottom */
    g.fillStyle=skCss(S.c,.82);g.fillRect(0,h-66,w,66);for(let i=0;i<64;i++){const x=i*16,q=g.createLinearGradient(x,0,x+16,0);q.addColorStop(0,'rgba(0,0,0,.42)');q.addColorStop(.5,'rgba(255,225,215,.20)');q.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=q;g.fillRect(x,h-66,16,66);}P.shade(g,0,h-68,w,6,.4,0);g.fillStyle='rgba(0,0,0,.10)';for(let y=h-60;y<h;y+=8)g.fillRect(0,y,w,2);},
  down(g,w,h,S){const P=SKPAINT;P.cloth(g,w,h,S.c,.02);const r=mulberry(8),n=S.L/S.quilt;for(let j=0;j<=n;j++){const y=j/n*h;P.shade(g,0,y-12,w,12,0,.40);P.shade(g,0,y,w,12,.40,0);P.stitch(g,[[0,y],[w,y]],'rgba(236,190,120,.75)',1.8,[6,4]);for(let i=0;i<70;i++){const x=r()*w,l=8+r()*20,q=r()<.5?-1:1;g.strokeStyle='rgba(0,0,0,'+(.10+r()*.14).toFixed(2)+')';g.lineWidth=1.5+r()*2;g.beginPath();g.moveTo(x,y+q*2);g.lineTo(x+(r()-.5)*6,y+q*l);g.stroke();}
      P.shade(g,0,y+h/n*.30,w,1,0,0);g.fillStyle='rgba(255,225,255,.07)';g.fillRect(0,y+h/n*.22,w,h/n*.30);}
    /* poppers and a zip up one side */
    const x=w*.72;g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x-11,0,22,h);g.fillStyle='#e0a94e';g.fillRect(x-3,0,6,h);g.fillStyle='rgba(60,30,0,.6)';for(let y=2;y<h;y+=6)g.fillRect(x-3,y,6,2.4);g.fillStyle=skCss(C_BLKISH,1);g.fillRect(0,h-15,w,15);},
  dirndl(g,w,h,S){const P=SKPAINT,r=mulberry(5);P.cloth(g,w,h,S.c,.04);for(let j=0;j<18;j++)for(let i=0;i<40;i++){const x=(i+(j&1)*.5)*w/40,y=(j+.5)*h/18;P.petals(g,x,y,5.2,4,'#e9e2cc',.785,.34);g.fillStyle='#c8403a';g.fillRect(x-1,y-1,2,2);}
    for(const[y,c,l]of[[h-60,'#b8322f',10],[h-46,'#e6b44a',3],[h-66,'#e6b44a',3]]){g.fillStyle=c;g.fillRect(0,y,w,l);}g.fillStyle='rgba(255,255,255,.75)';for(let x=5;x<w;x+=16){g.beginPath();g.arc(x,h-55,2.4,0,6.3);g.fill();}
    /* the apron: over the front, not quite as long, striped, with a lace edge */
    const m=w*.5,k0=108,k1=128,y1=h-86,A=()=>{g.beginPath();g.moveTo(m-k0,0);g.lineTo(m-k1,y1);g.lineTo(m+k1,y1);g.lineTo(m+k0,0);g.closePath();};
    g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=11;g.shadowOffsetY=5;g.fillStyle='#e9d9d4';A();g.fill();g.restore();g.save();A();g.clip();g.fillStyle='#ecdcd6';g.fillRect(m-k1,0,k1*2,y1);for(let x=-k1;x<k1;x+=16){g.fillStyle='#c4637a';g.fillRect(m+x,0,6,y1);g.fillStyle='rgba(196,99,122,.5)';g.fillRect(m+x+10,0,1.8,y1);}P.gather(g,w,20,70,r);g.restore();
    const L=[[m-k0,0],[m-k1,y1],[m+k1,y1],[m+k0,0]];for(let i=0;i<3;i++){const a=L[i],b=L[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/13);for(let q=0;q<=n;q++){const x=lerp(a[0],b[0],q/n),y=lerp(a[1],b[1],q/n);g.fillStyle='#f8f4ec';g.beginPath();g.arc(x,y,8.5,0,6.3);g.fill();}for(let q=0;q<n;q++){const x=lerp(a[0],b[0],(q+.5)/n),y=lerp(a[1],b[1],(q+.5)/n);g.fillStyle='rgba(120,80,84,.55)';g.beginPath();g.arc(x,y,1.9,0,6.3);g.fill();}}},
  flake(g,x,y,R,c,k,lw){g.save();g.translate(x,y);g.strokeStyle=c;g.lineWidth=lw||Math.max(1.3,R*.085);g.lineCap='round';for(let i=0;i<6;i++){g.rotate(1.0472);g.beginPath();g.moveTo(0,0);g.lineTo(0,-R);for(const[d,l]of k===0?[[.45,.32],[.72,.24]]:k===1?[[.60,.40]]:k===2?[[.32,.22],[.55,.30],[.80,.17]]:[[.86,.22],[.50,.20]])for(const s of[-1,1]){g.moveTo(0,-R*d);g.lineTo(s*R*l*.86,-R*(d+l*.5));}g.stroke();if(k===1){g.beginPath();g.moveTo(0,-R*.30);g.lineTo(R*.26,-R*.15);g.stroke();}}g.restore();},
  snow(g,w,h,S){const P=SKPAINT,r=mulberry(77);P.cloth(g,w,h,S.c,.05);{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(8,16,44,.45)');q.addColorStop(.55,'rgba(40,90,150,.10)');q.addColorStop(1,'rgba(150,196,226,.55)');g.fillStyle=q;g.fillRect(0,0,w,h);}
    const L=[];for(let k=0;k<900&&L.length<92;k++){const v=Math.pow(r(),.55),y=v*h*.93+8,R=lerp(9,38,v*v)*(.65+.5*r()),x=r()*w;if(L.some(q=>Math.hypot(Math.min(Math.abs(q[0]-x),w-Math.abs(q[0]-x)),q[1]-y)<(q[2]+R)*1.02))continue;L.push([x,y,R]);}
    L.forEach(([x,y,R],i)=>{for(const o of[-w,0,w])if(x+o>-R&&x+o<w+R)P.flake(g,x+o,y,R,'rgba(246,250,255,.95)',i%4);});for(let i=0;i<420;i++){const v=Math.pow(r(),.6);g.fillStyle='rgba(246,250,255,'+(.35+.5*r()).toFixed(2)+')';g.beginPath();g.arc(r()*w,v*h,1+r()*1.8,0,6.3);g.fill();}
    g.fillStyle='#f2f6fc';g.fillRect(0,h-9,w,9);},
  lemonOne(g,x,y,s,a){g.save();g.translate(x,y);g.rotate(a);SKPAINT.leaf(g,-s*.75,-s*.1,s*1.25,-2.3,'#4f8a48',.36);SKPAINT.leaf(g,-s*.75,-s*.1,s*1.05,-1.1,'#7bab58',.34);g.strokeStyle='#5a7a3a';g.lineWidth=2;g.beginPath();g.moveTo(-s*.8,0);g.lineTo(-s*1.2,-s*.2);g.stroke();
    const q=g.createRadialGradient(-s*.2,-s*.3,s*.1,0,0,s*1.05);q.addColorStop(0,'#fff19a');q.addColorStop(.45,'#f7d53a');q.addColorStop(1,'#dfa31c');g.fillStyle=q;g.beginPath();g.moveTo(-s,0);g.bezierCurveTo(-s*.78,-s*.30,-s*.62,-s*.68,0,-s*.66);g.bezierCurveTo(s*.62,-s*.66,s*.74,-s*.28,s*1.06,-s*.02);g.bezierCurveTo(s*.74,s*.30,s*.60,s*.66,0,s*.66);g.bezierCurveTo(-s*.62,s*.66,-s*.78,s*.30,-s,0);g.fill();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(-s*.22,-s*.32,s*.22,s*.09,-.4,0,6.3);g.fill();g.restore();},
  lemon(g,w,h,S){const P=SKPAINT,r=mulberry(3);P.cloth(g,w,h,S.c,.03);for(let j=0;j<6;j++)for(let i=0;i<11;i++){const x=(i+(j&1)*.5+.25)*w/11+(r()-.5)*12,y=(j+.5)*h/6+(r()-.5)*12,a=(r()-.5)*2.2+(i+j&1?.5:2.4);for(const o of[-w,0,w])if(x+o>-50&&x+o<w+50)P.lemonOne(g,x+o,y,22+(i*7+j*3)%5,a);
        const X=x+w/22,Y=y+4;P.petals(g,X,Y,9.5,5,'#ffffff',i,.36);P.petals(g,X,Y,9.5,5,'rgba(120,150,190,.20)',i+.6,.10);g.fillStyle='#eeb42c';g.beginPath();g.arc(X,Y,2.6,0,6.3);g.fill();P.leaf(g,X+6,Y+8,14,.9,'#7bab58');}
    g.fillStyle='#4a8fc0';g.fillRect(0,h-15,w,4);g.fillStyle='#f0c62e';g.fillRect(0,h-6,w,6);},
  wrap(g,w,h,S){const P=SKPAINT;P.cloth(g,w,h,S.c,.10);const bl='#3a6f9e',str=(x0,x1,f)=>{for(let i=0;i<22;i++){const y=f(i);g.fillStyle=i%2?bl:'#b9cfdc';g.fillRect(x0,y,x1-x0,i%2?12:3);}};str(0,w,i=>i*24+4);
    /* the end that comes over: its own stripes run down it, and the edge curves away to the hem */
    const m=w*.5,X=y=>m+92-10*Math.sin(y/h*3)-120*Math.pow(y/h,2.6);g.save();g.beginPath();g.moveTo(m-230,0);g.lineTo(X(0),0);for(let y=0;y<=h;y+=8)g.lineTo(X(y),y);g.lineTo(m-230,h);g.closePath();g.shadowColor='rgba(30,30,40,.65)';g.shadowBlur=12;g.shadowOffsetX=4;g.fillStyle=skCss(S.c);g.fill();g.shadowColor='transparent';g.clip();g.fillStyle=skCss(S.c,1.02);g.fillRect(m-232,0,360,h);for(let y=-200,i=0;y<h+260;y+=24,i++){g.strokeStyle=i%2?bl:'#b9cfdc';g.lineWidth=i%2?12:3;g.beginPath();g.moveTo(m-232,y);g.lineTo(m+110,y-150);g.stroke();}g.restore();
    P.shade(g,m-240,0,10,h,0,.16,1);const e=[];for(let y=0;y<=h;y+=8)e.push([X(y)-7,y]);P.stitch(g,e,'rgba(255,255,255,.85)',2);const r=mulberry(6);for(let i=0;i<130;i++){const x=r()*w,y=r()*h,l=20+r()*50,a=(r()-.5)*1.2+(r()<.5?1.57:0);g.strokeStyle='rgba('+(r()<.5?'255,255,255':'60,60,70')+',.11)';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}P.stitch(g,[[0,h-16],[w,h-16]],'rgba(255,255,255,.8)',2);},
  eye(g,x,y,rx,ry,a){g.save();g.translate(x,y);g.rotate(a||0);g.fillStyle='#ffffff';g.beginPath();g.ellipse(0,0,rx+3.4,ry+3.4,0,0,6.3);g.fill();g.strokeStyle='rgba(120,116,110,.45)';g.lineWidth=1;g.stroke();g.fillStyle='#a89f92';g.beginPath();g.ellipse(0,0,rx,ry,0,0,6.3);g.fill();g.fillStyle='rgba(60,54,48,.45)';g.beginPath();g.ellipse(0,-ry*.25,rx*.9,ry*.6,0,0,6.3);g.fill();g.restore();},
  brod(g,w,h,S){const P=SKPAINT;P.cloth(g,w,h,S.c,.04);const fl=(x,y,s,n)=>{for(let i=0;i<n;i++){const a=i/n*6.28318+.2;P.eye(g,x+Math.cos(a)*s,y+Math.sin(a)*s,s*.40,s*.23,a);}P.eye(g,x,y,s*.20,s*.20);};
    for(let j=0;j<5;j++)for(let i=0;i<16;i++){const x=(i+(j&1)*.5+.25)*w/16,y=34+j*66;for(const o of[0,-w])if(x+o>-20)fl(x+o,y,12,6);P.eye(g,x+w/32,y-4,2.6,2.6);P.eye(g,x+w/32,y+30,2.2,2.2);}
    /* the border: big flowers between arches, and a scalloped edge */
    const k=18,W_=w/k,y=h-78;P.stitch(g,[[0,y-40],[w,y-40]],'#ffffff',4,[]);P.stitch(g,[[0,y-37],[w,y-37]],'rgba(120,116,110,.55)',1.4,[]);for(let i=0;i<k*3;i++)P.eye(g,(i+.5)*W_/3,y-30,3,3);for(let i=0;i<k;i++){const x=(i+.5)*W_;fl(x,y+6,16,8);for(const s of[-1,1])P.eye(g,x+s*W_*.5,y+20,9*.55,9,0);for(let q=-3;q<=3;q++){const a=q*.40;P.eye(g,x+Math.sin(a)*W_*.44,y+30+Math.cos(a)*W_*.38,2.8,2.8);}g.strokeStyle='rgba(130,124,116,.75)';g.lineWidth=2;g.beginPath();g.arc(x,h-W_*.5-2,W_*.5,.05,3.09);g.stroke();}P.shade(g,0,h-5,w,5,0,.12);},
  terra(g,w,h,S){const P=SKPAINT,r=mulberry(17);P.cloth(g,w,h,S.c,.09);for(let i=0;i<620;i++){const x=r()*w,y=r()*h;g.strokeStyle='rgba('+(r()<.5?'255,205,165':S.ln||'70,18,6')+',.10)';g.lineWidth=1.5+r()*2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+r()*8-4,y+20,x+r()*10-5,y+30+r()*50);g.stroke();}
    const cr=S.cr||'#f2e2c4',ln=S.ln||'60,20,8',tr=y=>{g.fillStyle=cr;for(let x=0;x<w;x+=16){g.beginPath();g.arc(x+8,y+7,4.6,0,6.3);g.fill();}g.fillRect(0,y,w,3.5);g.fillStyle='rgba('+ln+',.32)';for(let x=0;x<w;x+=16){g.beginPath();g.arc(x+9.5,y+9.5,2.2,0,6.3);g.fill();}};
    for(const t of S.tier){const y=t/S.L*h;P.gather(g,w,y,44,r);tr(y-9);}
    /* a band of diamonds above the hem */
    const k=48,y=h-50;g.lineWidth=2.4;for(let i=0;i<k;i++){const x=(i+.5)*w/k,d=w/k*.42;g.strokeStyle=cr;g.beginPath();g.moveTo(x,y-d);g.lineTo(x+d,y);g.lineTo(x,y+d);g.lineTo(x-d,y);g.closePath();g.stroke();g.fillStyle=S.gems?S.gems[i%2]:i%2?'#e8a83e':'#2f7f86';g.fillRect(x-2.6,y-2.6,5.2,5.2);}for(const q of[-15,15])P.stitch(g,[[0,y+q],[w,y+q]],cr,2.2,[]);tr(h-20);},
  tile(g,w,h,S){const P=SKPAINT,q=64,b='#1f4f9c',l='#5f94cf',y_='#ecbc3c',wh='#f3f5f6',T=(o)=>skTile(g,q*2,q*2,d=>{d.fillStyle=wh;d.fillRect(0,0,q*2,q*2);for(const[cx,cy]of[[0,0],[1,0],[0,1],[1,1]]){d.save();d.translate((cx+.5)*q,(cy+.5)*q);for(let i=0;i<4;i++){d.save();d.rotate(i*1.5708);
        /* a quarter turn of it at a time: petals in the middle, quarter rings at the corners that meet up as circles */
        d.fillStyle=b;d.beginPath();d.moveTo(0,0);d.quadraticCurveTo(11,-9,24,0);d.quadraticCurveTo(11,9,0,0);d.fill();d.fillStyle=l;d.beginPath();d.moveTo(3,3);d.quadraticCurveTo(17,6,19,19);d.quadraticCurveTo(6,17,3,3);d.fill();d.fillStyle=y_;d.beginPath();d.arc(26.5,0,2.8,0,6.3);d.fill();
        d.strokeStyle=b;d.lineWidth=4.5;d.beginPath();d.arc(32,32,15,Math.PI,Math.PI*1.5);d.stroke();d.strokeStyle=l;d.lineWidth=2;d.beginPath();d.arc(32,32,9.5,Math.PI,Math.PI*1.5);d.stroke();d.fillStyle=b;d.beginPath();d.moveTo(32,32);d.arc(32,32,5,Math.PI,Math.PI*1.5);d.fill();d.restore();}
        d.fillStyle=y_;d.beginPath();d.arc(0,0,4.6,0,6.3);d.fill();d.fillStyle=b;d.beginPath();d.arc(0,0,1.8,0,6.3);d.fill();d.strokeStyle='rgba(120,140,170,.45)';d.lineWidth=1;d.strokeRect(-32,-32,64,64);d.restore();}});
    g.fillStyle=T();g.fillRect(0,0,w,h-64);P.cloth_(g,w,h);
    /* the border along the bottom of the wall */
    const y=h-64;g.fillStyle=b;g.fillRect(0,y,w,64);g.fillStyle=y_;g.fillRect(0,y+4,w,4);g.fillRect(0,h-9,w,4);for(let i=0;i<32;i++){const x=(i+.5)*32;g.fillStyle=wh;g.beginPath();g.moveTo(x-16,y+47);g.quadraticCurveTo(x-11,y+18,x,y+14);g.quadraticCurveTo(x+11,y+18,x+16,y+47);g.lineTo(x+9,y+47);g.quadraticCurveTo(x+7,y+28,x,y+25);g.quadraticCurveTo(x-7,y+28,x-9,y+47);g.fill();g.fillStyle=l;g.beginPath();g.ellipse(x,y+39,3.6,7,0,0,6.3);g.fill();}},
  cloth_(g,w,h){const r=mulberry(9);g.fillStyle=skTile(g,64,64,q=>{for(let i=0;i<900;i++){q.fillStyle='rgba(20,30,60,'+(r()*.07).toFixed(3)+')';q.fillRect(r()*64,r()*64,1,2);}});g.fillRect(0,0,w,h);}};
Object.assign(SKPAINT,TH_SKPAINT,YK_SKPAINT);   /* ttgear.js */
const C_BLKISH=skC(.115,.09,.125);

/* ---- things sewn on. Drawn flat: x to the wearer's left, y up, z out from the cloth, metres; every corner of them is then
   pinned to the cloth where it lies, so they bend with it. [how far round (.5 the front), how far down] is where 0,0 goes ---- */
const SKBITS={
  cord(p){const t=skC(.27,.15,.07);return[.07,.17,.27,.37,.47].map(d=>[.5,d,()=>{pkSheet(p,[[.0125,.0005],[.0125,.0045],[.0095,.0062],[.0070,.0050],[0,.0050]].map(([r,z])=>{const l=[];for(let i=0;i<=12;i++){const a=(i%12)/12*6.28319;l.push([Math.cos(a)*r,Math.sin(a)*r,z]);}return l;}),t);for(const s of[-1,1])p.cbox(s*.0028,0,.0054,.0018,.0018,.0012,skC(.85,.72,.45),true);}]);},
  kilt(p){const m=skC(.78,.79,.83);return[[.5+.80/6.28318*.62-.012,.385,()=>{const T=(a,b,r)=>pkTube(p,a,b,r||.0019,r||.0019,6,m,true),L=[];T([0,-.036,.005],[0,.036,.007]);for(let i=0;i<=8;i++){const a=i/8*Math.PI;L.push([.0055-.0055*Math.cos(a),-.036-.0055*Math.sin(a),.005]);}for(let i=1;i<L.length;i++)T(L[i-1],L[i]);T([.011,-.036,.005],[.010,.034,.006],.0014);pkSheet(p,[[.030,.006],[.034,.0085],[.043,.0085],[.047,.005]].map(([y,w])=>pkRing(10,y,w,.0045,.0045,.005,.0065)),m);}]];},
  biker(p){const m=skC(.76,.77,.81),o=[];for(const[u,d]of[[.352,.055],[.352,.085],[.648,.055],[.648,.085]])o.push([u,d,()=>p.geo(new THREE.SphereGeometry(.0052,8,6),C=>C.copy(m),new THREE.Matrix4().setPosition(0,0,.001))]);
    o.push([.5-.028,.105,()=>{p.cbox(0,-.006,.005,.0055,.022,.0035,m,true);p.cbox(0,.008,.006,.010,.010,.006,m,true);}]);return o;},
  bow(p,c,c2,s){const loop=(q)=>{for(const f of[false,true])pkPatch(p,(u,v)=>{const t=v,w=.017*Math.sin(Math.PI*Math.min(1,.16+t*.74))+.004;return[q*(.004+.058*t),.004-.012*t*t+u*w*s,(f?.004:.014)+.012*Math.sin(Math.PI*t)*(f?.35:1)-.004*u*u];},4,7,f?c2:c,(q<0)!==f?{flip:true}:{});},
      tail=(q,l)=>pkPatch(p,(u,v)=>{const y=-(1-v)*l;return[q*(.008+.030*(1-v))+u*(.009+.006*(1-v)),y-.010*(1-v)*Math.abs(u)*(v<.01?1.4:0),.0065+.003*Math.sin(v*9+q)];},3,8,c);tail(-1,.20*s);tail(1,.165*s);loop(-1);loop(1);pkBall(p,0,.002,.014,.0095*s,.012*s,.008,10,7,c2);},
  dirndl(p){return[[.5+.108,.070,()=>SKBITS.bow(p,skC(.80,.42,.50),skC(.66,.30,.38),1.1)]];},
  wrap(p){return[[.5+.125,.075,()=>SKBITS.bow(p,skC(.90,.87,.78),skC(.76,.73,.65),.9)]];}};

/* ---- what never changes about one kind: its rows and columns, its picture, its trimmings ---- */
const SKD={kit:{},list:[],NT:64,NH:32,CH:[],SH:[],K:[],frame:0};
for(let k=0;k<32;k++){SKD.CH.push(Math.cos(k/32*6.283185));SKD.SH.push(Math.sin(k/32*6.283185));}
/* one over the cosine between a direction and the ring's own, at each of those and halfway between */
for(let m=0;m<2;m++){const l=new Float64Array(12);for(let k=-5;k<=6;k++)l[k+5]=1/Math.max(.2,Math.cos((k-m/2)/32*6.283185));SKD.K.push(l);}
const skProf=(S,d)=>{const g=Math.pow(clamp((d-.03)/(S.L-.03),0,1),.92);return lerp(.183,S.R,g);};
function skirtKind(S){let k=SKD.kit[S.k];if(k)return k;const L=S.L,d=[],o=[];
  if(S.quilt){const n=Math.round(L/S.quilt);for(let j=0;j<n;j++)for(const[f,q]of[[0,0],[.22,.80],[.5,1],[.78,.80]])if(j||f>.4){d.push((j+f)*L/n);o.push(q*S.puff);}d.push(L);o.push(.001);}
  else{const n=14,T=S.tier||[];for(let j=0;j<=n;j++){const y=lerp(.055,L,j/n);if(!T.some(t=>Math.abs(t-y)<.016))d.push(y);}for(const t of T)d.push(t-.0015,t);d.sort((a,b)=>a-b);
    for(const y of d){let q=0;if(T.length){let a=0,b=L;for(const t of T)if(y>=t)a=t;else{b=t;break;}q=(y-a)/(b-a);q=.004+.018*Math.pow(q,.8);}o.push(q);}}
  d.unshift(0,.028);o.unshift(0,0);
  const NR=d.length,U=[],F=[];if(S.pl){const t=[0,.36,.72,.965];for(let i=0;i<S.pl;i++)for(let m=0;m<4;m++){const u=(i+t[m])/S.pl;U.push(u);F.push(Math.abs((i+.5)/S.pl-.5)<S.flat/6.28318?.45:t[m]);}}else for(let i=0;i<96;i++){U.push(i/96);F.push(0);}
  const NA=U.length;U.push(1);F.push(F[0]);const N1=NA+1,uv=new Float32Array((NR+1)*N1*2),ix=[];
  for(let j=0;j<=NR;j++)for(let i=0;i<N1;i++){uv[(j*N1+i)*2]=U[i];uv[(j*N1+i)*2+1]=1-Math.min(.998,(j<NR?d[j]:L*.99)/L);}
  for(let j=0;j<NR;j++)for(let i=0;i<NA;i++){const a=j*N1+i;ix.push(a,a+1,a+N1,a+1,a+N1+1,a+N1);}
  /* how the folds go, once and for all: they wander a bit, and no two are as deep */
  const fo=new Float32Array(NR*N1),sn=U.map(u=>Math.sin((u-.5)*6.283185)),cs=U.map(u=>Math.cos((u-.5)*6.283185));if(S.nf)for(let j=0;j<NR;j++)for(let i=0;i<N1;i++){const p=U[i]*6.283185,g=clamp((d[j]-.03)/(L-.03),0,1);fo[j*N1+i]=(1+Math.cos(S.nf*(p+.10*Math.sin(2*p+1.3)+.05*Math.sin(3*p+.5))+g*.7*Math.sin(p*3+2)))*(.70+.30*Math.sin(p*2+.6));}
  k=SKD.kit[S.k]={S,d,o,U,F,NA,N1,NR,fo,sn:Float64Array.from(sn),cs:Float64Array.from(cs),pu:U.map(u=>Math.abs(Math.sin(u*37.699))),uv:new THREE.BufferAttribute(uv,2),ix:new THREE.BufferAttribute(new Uint16Array(ix),1),bit:null};
  const tex=k.tex=lazyTex(1024,512,(g,w,h)=>SKPAINT[S.k](g,w,h,S));tex.wrapS=THREE.RepeatWrapping;const sp=S.sp||.07;
  k.mat=worldFX(new THREE.MeshPhongMaterial({map:tex,specular:new THREE.Color(sp,sp,sp),shininess:S.sh||12,side:THREE.DoubleSide,alphaTest:S.coat?.5:0}),{key:'skirt',beam:false,uniforms:ROOMLIT,frag:ROOM_DECL,emissive:BEAM_SOFT+ROOM_SOFT,color:'diffuseColor.rgb*=gl_FrontFacing?1.:.40;'});
  if(SKBITS[S.k]){const P=[],N=[],C=[],I=[],D=[],n=SKBITS[S.k](new Tint()).length;for(let q=0;q<n;q++){const p=new Tint(),B=SKBITS[S.k](p)[q];B[2]();const k0=P.length/3;for(let v=0;v<p.k;v++){const x=p.p[v*3],y=p.p[v*3+1],z=p.p[v*3+2],dn=clamp(B[1]-y,.03,L-.004);D.push(B[0]-x/(6.28318*skProf(S,dn)),dn);P.push(0,0,z);N.push(p.n[v*3],p.n[v*3+1],p.n[v*3+2]);C.push(p.c[v*3],p.c[v*3+1],p.c[v*3+2]);}for(const i of p.i)I.push(k0+i);}
    k.bit={z:P,n:N,c:new THREE.BufferAttribute(new Float32Array(C),3),ix:new THREE.BufferAttribute(new Uint16Array(I),1),at:D.length/2,row:[],f:[],col:[],e:[]};
    for(let v=0;v<k.bit.at;v++){const u=((D[v*2]%1)+1)%1,y=D[v*2+1];let j=1;while(j<NR-2&&d[j+1]<y)j++;let i=0;while(i<NA-1&&U[i+1]<=u)i++;k.bit.row.push(j);k.bit.f.push(clamp((y-d[j])/(d[j+1]-d[j]),0,1));k.bit.col.push(i);k.bit.e.push((u-U[i])/(U[i+1]-U[i]));}}
  return k;}
/* one person's, made when they put one on; other kinds after that only when it's a different one */
function skirtOn(c){const S=tailOf(c.kit.look);let K=c.skirt;if(K&&K.S===S)return;if(K){c.g.remove(K.m);K.m.geometry.dispose();if(K.b){c.g.remove(K.b);K.b.geometry.dispose();}c.skirt=null;}if(!S)return;
  const k=skirtKind(S),n=(k.NR+1)*k.N1,dyn=(q,s)=>new THREE.BufferAttribute(new Float32Array(q),s).setUsage(THREE.DynamicDrawUsage),mk=(g,m)=>{g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),2.1);const o=new THREE.Mesh(g,m);o.castShadow=c.torso.castShadow;c.g.add(o);return o;};
  const g=new THREE.BufferGeometry();g.setAttribute('position',dyn(n*3,3));g.setAttribute('normal',dyn(n*3,3));g.setAttribute('uv',k.uv.clone());g.setIndex(k.ix.clone());   /* copies: throwing one away mustn't take somebody else's with it */
  K=c.skirt={k,S,c,m:mk(g,k.mat),b:null,kn:[new THREE.Vector3(),new THREE.Vector3()],ast:0,todo:false,on:false,seen:0,tm:-99,hs:new Float32Array(k.NR*SKD.NH),A:[0,0,0],v:[0,0,0],yaw:0,om:0,q:[0,0,0,0],tw:[0,0],fl:[0,0]};
  if(k.bit){const b=new THREE.BufferGeometry();b.setAttribute('position',dyn(k.bit.at*3,3));b.setAttribute('normal',dyn(k.bit.at*3,3));b.setAttribute('color',k.bit.c.clone());b.setIndex(k.bit.ix.clone());K.b=mk(b,courierMat);}}
/* from the end of courierLegs: they've been posed */
function skirtMark(c){const K=c.skirt;K.ast=Math.max(0,c.skA||0);K.sq=c.skA===-1;c.skA=0;if(K.sq)for(const m of[...c.th,...c.sh]){m.scale.x*=.86;m.scale.z=.86;}K.todo=true;K.seen=SKD.frame;if(!K.on){K.on=true;SKD.list.push(K);}}
const _skFr=new THREE.Frustum(),_skM=new THREE.Matrix4(),_skS=new THREE.Sphere(),_skV=new THREE.Vector3();
scene.onBeforeRender=(r,s,cam)=>{const L=SKD.list;if(!L.length)return;SKD.frame++;let set=false;
  for(let i=L.length-1;i>=0;i--){const K=L[i];if(SKD.frame-K.seen>900){K.on=false;L.splice(i,1);K.m.geometry.dispose();if(K.b)K.b.geometry.dispose();continue;}   /* gone home, or put away: it's made again if it's wanted */if(!K.todo)continue;const c=K.c;let o=c.g,ok=true;while(o&&ok){ok=o.visible;if(!o.parent)ok=ok&&o===scene;o=o.parent;}if(!ok||c.skirt!==K)continue;
    if(!set){set=true;_skFr.setFromProjectionMatrix(_skM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));}
    _skS.center.set(0,.9,0).applyMatrix4(c.g.matrixWorld);_skS.radius=1.6;if(!_skFr.intersectsSphere(_skS))continue;
    /* a long way off, a few times a second will do */
    const d=_skS.center.distanceTo(_skV.setFromMatrixPosition(cam.matrixWorld));if(K.tm>-90&&(d>90&&(SKD.frame+i)%12||d>40&&(SKD.frame+i)%4))continue;
    skirtDrape(K);}};
/* now, wherever it is: for the studio, and for a dummy that's about to be frozen */
function skirtNow(c){const K=c.skirt;if(!K)return;c.g.updateWorldMatrix(true,true);skirtDrape(K);}
const skirtShow=(K,on)=>{K.m.visible=on;if(K.b)K.b.visible=on;};

/* ---- the drape ---- */
const _skP=new Float64Array(40*132*3),_skHd=new Float64Array(32),_skRd=new Float64Array(64),_skRe=new Float64Array(64),_skL=[0,1].map(()=>({H:[0,0,0],K:[0,0,0],A:[0,0,0],t:[0,0,0],s:[0,0,0]}));
const skN=v=>{const l=Math.hypot(v[0],v[1],v[2])||1e-6;v[0]/=l;v[1]/=l;v[2]/=l;return v;},skDot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],skMix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
/* how thick a leg in its trousers is, s down from the hip: sideways, and front to back */
const SKW=[[0,.0865],[.06,.0865],[.16,.0805],[.27,.0705],[.37,.0630],[.45,.0590],[.50,.0580],[.57,.0590],[.636,.0570],[.638,.0625],[.665,.0610],[.75,.0525],[.83,.0475],[1.1,.050]],SKDP=[[0,.1040],[.06,.1030],[.16,.0935],[.27,.0815],[.37,.0705],[.45,.0640],[.50,.0640],[.57,.0700],[.636,.0670],[.638,.0725],[.665,.0710],[.75,.0590],[.83,.0550],[1.1,.055]];
const SKWT=Float64Array.from({length:121},(_,i)=>pkLin(i/100,SKW)),SKDT=Float64Array.from({length:121},(_,i)=>pkLin(i/100,SKDP)),skWid=(T,s)=>{const x=clamp(s,0,1.19)*100,i=x|0;return T[i]+(T[i+1]-T[i])*(x-i);};
function skirtDrape(K){const c=K.c,S=K.S,k=K.k,NA=k.NA,N1=k.N1,NR=k.NR,NH=32,L=S.L,LT=LEG[0],LS=LEG[1],B=BUILDS[c.kit.look[0]],lg=B.leg*(trOf(c.kit.look).fat||1)*bulkOf(c.kit.look).a,ast=K.ast;K.todo=false;
  if(!c.pelvis.visible){skirtShow(K,false);return;}skirtShow(K,true);
  /* ---- the swing: everything here is in the wearer's own space, which is why the world's jolts come in backwards ---- */
  const tm=FX.time.value,mw=c.g.matrixWorld.elements,pe=c.pelvis.matrix.elements,te=c.torso.matrix.elements,sc=Math.hypot(mw[0],mw[1],mw[2])||1;let dt=tm-K.tm;const px=pe[12],py=pe[13],pz=pe[14],W=[0,1,2].map(i=>mw[i]*px+mw[4+i]*py+mw[8+i]*pz+mw[12+i]),yaw=Math.atan2(mw[8],mw[10])+c.pelvis.rotation.y;
  const same=dt>=0&&dt<1e-5,fresh=!same&&(!(dt>0&&dt<.4)||K.last!==ast||Math.hypot(W[0]-K.A[0],W[1]-K.A[1],W[2]-K.A[2])>1.6);K.last=ast;const q=K.q,tw=K.tw,fl=K.fl;
  if(fresh){q.fill(0);tw.fill(0);fl.fill(0);K.v=[0,0,0];K.om=0;K.A=W;K.yaw=yaw;}
  else if(!same){dt=Math.min(dt,.12);const v=[0,1,2].map(i=>(W[i]-K.A[i])/dt),f=Math.min(1,dt*22),a=[0,1,2].map(i=>{const n=K.v[i]+(v[i]-K.v[i])*f,r=clamp((n-K.v[i])/dt,-22,22);K.v[i]=n;return r;});let dy=yaw-K.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy))/dt;const o0=K.om;K.om+=(clamp(dy,-11,11)-K.om)*Math.min(1,dt*20);const al=clamp((K.om-o0)/dt,-60,60);
    const ax=(a[0]*mw[0]+a[1]*mw[1]+a[2]*mw[2])/sc,az=(a[0]*mw[8]+a[1]*mw[9]+a[2]*mw[10])/sc,st=S.st,w0=lerp(7.6,15,st),z=lerp(.24,.55,st),gain=lerp(.95,.45,st),run=ast?0:c.a||0;
    /* walking into the air: it trails, and lifts a little when you hurry */
    const back=(c.fw===-1||c.back?-1:1)*run*lerp(.050,.018,st),spin=Math.min(.13,.0046*K.om*K.om)*lerp(1.25,.45,st),want=spin+Math.max(0,run-.6)*.028*(1-st*.6)+clamp(-K.v[1]*.022,0,.09)*(ast?0:1);
    const n=Math.ceil(dt/.017),h=dt/n;for(let i=0;i<n;i++){q[2]+=(-ax*gain-w0*w0*q[0]-2*z*w0*q[2])*h;q[3]+=(-az*gain-w0*w0*(q[1]-back)-2*z*w0*q[3])*h;q[0]=clamp(q[0]+q[2]*h,-.15,.15);q[1]=clamp(q[1]+q[3]*h,-.15,.15);tw[1]+=(-al*.8-w0*w0*.7*tw[0]-1.5*z*w0*tw[1])*h;tw[0]=clamp(tw[0]+tw[1]*h,-.5,.5);fl[1]+=((want-fl[0])*55-fl[1]*8.5)*h;fl[0]=clamp(fl[0]+fl[1]*h,-.02,.16);}
    K.A=W;K.yaw=yaw;}
  K.tm=tm;const rel=fresh?0:same?1:Math.exp(-dt*lerp(8,15,S.st)*(1+Math.max(0,(c.a||0)-.6))),P=_skP;
  /* ---- the legs ---- */
  for(const i of[0,1]){const l=_skL[i],H=c.H[i],N=K.kn[i],A=c.an[i];l.H[0]=H.x;l.H[1]=H.y;l.H[2]=H.z;l.K[0]=N.x;l.K[1]=N.y;l.K[2]=N.z;l.t[0]=N.x-H.x;l.t[1]=N.y-H.y;l.t[2]=N.z-H.z;l.s[0]=A.x-N.x;l.s[1]=A.y-N.y;l.s[2]=A.z-N.z;skN(l.t);skN(l.s);for(let x=0;x<3;x++)l.A[x]=l.K[x]+l.s[x]*(LS+.10);}
  const l0=_skL[0],l1=_skL[1],Xp=[pe[0],pe[1],pe[2]],O=[(l0.H[0]+l1.H[0])/2,(l0.H[1]+l1.H[1])/2,(l0.H[2]+l1.H[2])/2];
  /* down is down, even on a slope */
  const gy=[-mw[1]/sc,-mw[5]/sc,-mw[9]/sc],dw=[0,-1,0];if(gy[1]<-.3){dw[0]=gy[0]*.6;dw[1]=-.4+gy[1]*.6;dw[2]=gy[2]*.6;skN(dw);}
  const mt=skN([l0.t[0]+l1.t[0],l0.t[1]+l1.t[1],l0.t[2]+l1.t[2]]),ms=skN([l0.s[0]+l1.s[0],l0.s[1]+l1.s[1],l0.s[2]+l1.s[2]]),e=ast?1:K.sq?smooth(.26,.78,1-Math.max(0,skDot(mt,dw))):smooth(.48,.86,1-Math.max(0,skDot(l0.t,dw),skDot(l1.t,dw)));
  /* over the knees and then straight down: it doesn't follow shins that go back underneath */
  {const a=skDot(mt,dw),F=skN([mt[0]-dw[0]*a,mt[1]-dw[1]*a,mt[2]-dw[2]*a]),b=skDot(ms,F);if(b<0){for(let x=0;x<3;x++)ms[x]-=F[x]*b;skN(ms);}}
  const base=(j,rx,rz,y,f)=>{f=f||0;for(let i=0;i<=NA;i++){const a=(k.U[i]-.5)*6.283185,x=Math.sin(a)*rx,zz=-Math.cos(a)*(Math.cos(a)>0?rz+f:rz*1.03),o=(j*N1+i)*3;P[o]=te[0]*x+te[4]*y+te[8]*zz+te[12];P[o+1]=te[1]*x+te[5]*y+te[9]*zz+te[13];P[o+2]=te[2]*x+te[6]*y+te[10]*zz+te[14];}};
  /* let out round the middle for whoever's in it */const Zs=cbShape(c.kit.look),Zb=bulkOf(c.kit.look),kx=Zb.h*(1+.12*Zs.belly+.05*Math.max(0,Zs.hips-.3)),kz=Zb.d*(1+.12*Zs.belly+.05*Math.max(0,Zs.hips-.3)),zf=.055*Zs.belly;      /* zf: how far forward a tummy pushes it */
  if(S.coat){/* over whatever's on your legs, hips and all */base(0,.176*kx,.132*kz,.004,zf);base(1,.193*kx,.149*kz,-.041,zf);}else{base(0,.163*kx,.120*kz,-.012,zf);base(1,.174*kx,.130*kz,-.041,zf);}
  if(ast)skirtAstride(K,P,lg,tm,Math.hypot(K.v[0],K.v[2]));
  else{const C=[O[0],O[1]+.015,O[2]];let d0=0,r0=.18;const floor=.012,C0=[0,0,0];
    for(let j=2;j<NR;j++){const s=k.d[j],g=clamp((s-.03)/(L-.03),0,1),kb=smooth(LT-.06,LT+.09,s),Dl=skN(skMix(mt,ms,kb)),D=skN(skMix(dw,Dl,e*smooth(-.03,.07,s))),bent=e*kb,g13=Math.pow(g,1.3);
      let ax=skProf(S,s),bz=lerp(.142,S.R*.90,Math.pow(g,.92));const zo=smooth(.75,0,g);ax*=lerp(1,kx,zo);bz*=lerp(1,kz,zo);const rb0=(ax+bz)/2;ax=lerp(ax,Math.min(ax,.200+.02*g),e);bz=lerp(bz,skWid(SKDT,s)*lg+.016,e*smooth(.04,.14,s));ax+=fl[0]*g13;bz+=fl[0]*g13*(1-e*.8);if(S.coat){const q=.026*smooth(.46,.16,s);ax+=q;bz+=q;}
      const r=(ax+bz)/2,ds=s-d0,st=ds*Math.sqrt(1-Math.min(.75,((r-r0)/ds)*((r-r0)/ds)*(1-e)));d0=s;r0=r;for(let x=0;x<3;x++){C0[x]=C[x];C[x]+=D[x]*st;}
      if(e>0){/* sat down: keep to the middle of the legs */const m=[0,1,2].map(x=>(s<LT?l0.H[x]+l1.H[x]+(l0.t[x]+l1.t[x])*s:l0.K[x]+l1.K[x]+(l0.s[x]+l1.s[x])*(s-LT))/2-C[x]),a=skDot(m,D);for(let x=0;x<3;x++)C[x]+=(m[x]-D[x]*a)*e;}
      const X=skN([Xp[0]-D[0]*skDot(Xp,D),Xp[1]-D[1]*skDot(Xp,D),Xp[2]-D[2]*skDot(Xp,D)]),N=[X[1]*D[2]-X[2]*D[1],X[2]*D[0]-X[0]*D[2],X[0]*D[1]-X[1]*D[0]];
      const gq=Math.pow(g,1.4)*(1-e*.85),qX=(q[0]*X[0]+q[1]*X[2])*gq,qN=(q[0]*N[0]+q[1]*N[2])*gq,hs=K.hs,J=j*NH;
      for(let h=0;h<NH;h++){const sx=SKD.SH[h],cx=SKD.CH[h];_skHd[h]=Math.sqrt(ax*ax*sx*sx+bz*bz*cx*cx)+qX*sx+qN*cx+(cx>0?zf*zo*cx:0);}
      /* and where the legs go through this ring: each half of a leg is a round-ended bar, and all of it that's near enough counts */
      for(const l of _skL)for(const[A,T,len,s0]of[[l.H,l.t,LT,0],[l.K,l.s,LS+.1,LT]]){const f0=(A[0]-C[0])*D[0]+(A[1]-C[1])*D[1]+(A[2]-C[2])*D[2],df=skDot(T,D),R0=.052*lg;let t0=0,t1=len;if(Math.abs(df)>1e-4){const a=(-R0-f0)/df,b=(R0-f0)/df;t0=Math.max(0,Math.min(a,b));t1=Math.min(len,Math.max(a,b));}else if(Math.abs(f0)>R0)continue;if(t0>t1)continue;
        for(let n=Math.abs(df)>.93&&t1<len&&t0>0?2:0;n<3;n++){const t=n===0?t0:n===1?t1:clamp(Math.abs(df)>1e-4?-f0/df:(t0+t1)/2,t0,t1),ss=s0+t,f=f0+df*t,k=Math.sqrt(Math.max(0,1-f*f/(.0043*lg*lg)));let w=1;if(e>0){const bs=Math.abs(ss-s);if(bs>.12)w=lerp(1,smooth(.28,.12,bs),Math.min(1,e*1.6));if(w<=0)continue;}
          const x=A[0]+T[0]*t-C[0],y=A[1]+T[1]*t-C[1],z=A[2]+T[2]*t-C[2],cX=x*X[0]+y*X[1]+z*X[2],cN=x*N[0]+y*N[1]+z*N[2],mg=(S.coat?.024:.009)+.011*Math.max(0,1-Math.abs(ss-LT)/.08),rx=skWid(SKWT,ss)*lg*k+mg,rn=skWid(SKDT,ss)*lg*k+mg;
          for(let h=0;h<NH;h++){const sx=SKD.SH[h],cx=SKD.CH[h],v=(cX*sx+cN*cx+Math.sqrt(rx*rx*sx*sx+rn*rn*cx*cx))*w;if(v>_skHd[h])_skHd[h]=v;}}}
      /* below a knee it hangs straight down, more or less, and doesn't tuck back in under it */
      if(j>2){const dp=ds*(.22+e*.16),a=(C0[0]-C[0])*X[0]+(C0[1]-C[1])*X[1]+(C0[2]-C[2])*X[2],b=(C0[0]-C[0])*N[0]+(C0[1]-C[1])*N[1]+(C0[2]-C[2])*N[2];for(let h=0;h<NH;h++){const v=hs[J-NH+h]+a*SKD.SH[h]+b*SKD.CH[h]-dp;if(v>_skHd[h])_skHd[h]=v;}}
      /* pushed out at once, but it only falls back at its own pace */
      let pm=0;for(let h=0;h<NH;h++){const v=_skHd[h],o=hs[J+h];hs[J+h]=_skHd[h]=o>v&&rel?v+(o-v)*rel:v;pm+=_skHd[h];}pm/=NH;
      for(let h=0,i=0;h<NH;h++)for(let m=0;m<2;m++,i++){const Z=SKD.K[m];let v=9;for(let u=0;u<12;u++){const z=_skHd[(h+u-5)&31]*Z[u];if(z<v&&z>0)v=z;}_skRd[i]=v;}
      for(let i=0;i<64;i++)_skRe[i]=Math.max(_skRd[i],(_skRd[(i+63)&63]+_skRd[i]*2+_skRd[(i+1)&63])*.25);for(let i=0;i<64;i++)_skRd[i]=(_skRe[(i+63)&63]+_skRe[i]*2+_skRe[(i+1)&63])*.25;
      /* what's left over hangs in folds */
      const slack=Math.max(0,rb0*lerp(1.0,S.fu,smooth(.05,.75,g))*(1+g*.02)/pm-1),nf=S.nf||S.pl,Af=S.nf?Math.min(.030,pm*2/nf*Math.sqrt(slack))*smooth(.02,.45,g)*(1-e*lerp(.72,.35,kb)):S.pl?clamp(pm*2.2/nf*Math.sqrt(slack+.03),.004,.017)*smooth(0,.35,g)*(1-e*.45):0,a0=tw[0]*Math.pow(g,1.2),of=k.o[j]*(1-e*.35),puff=S.puff&&!S.quilt?S.puff:0,s0=Math.sin(a0),c0=Math.cos(a0),t0=a0/6.283185*64,fo=k.fo,jo=j*N1;
      for(let i=0;i<=NA;i++){const t=(k.U[i]-.5)*64+t0+128,i0=t|0,r0=_skRd[i0&63],R=r0+(_skRd[(i0+1)&63]-r0)*(t-i0),sa=k.sn[i]*c0+k.cs[i]*s0,ca=k.cs[i]*c0-k.sn[i]*s0;let v=R+of;
        if(S.nf){v+=Af*fo[jo+i]*(e&&ca<0?1-e*.8:1);if(puff)v+=puff*k.pu[i];}else if(S.pl)v+=Af*k.F[i]*(e&&ca<0?1-e*.8:1);
        /* a lap: it dips between the legs */
        if(e>.05&&ca>0){const x=sa*v;v-=e*(1-kb)*.022*smooth(.05,.16,s)*Math.exp(-x*x/.0022)*clamp(slack*4+.35,0,1);}
        const li=Math.min(.36,.72*Math.max(0,R-r-.02))*g*(1-e),o=(j*N1+i)*3;P[o]=C[0]+X[0]*sa*v+N[0]*ca*v-D[0]*li;P[o+1]=C[1]+X[1]*sa*v+N[1]*ca*v-D[1]*li;P[o+2]=C[2]+X[2]*sa*v+N[2]*ca*v-D[2]*li;
        if(P[o+1]<floor){/* it's reached the ground: the rest lies round about */const m=Math.min(.10,floor-P[o+1])*.55,cl=Math.hypot(P[o]-C[0],P[o+2]-C[2])||1;P[o]+=(P[o]-C[0])/cl*m;P[o+2]+=(P[o+2]-C[2])/cl*m;P[o+1]=floor+.004*Math.sin(i*.5+j);}}}}
  /* on your haunches: the front goes over the knees, but the back has nothing to lie on and drops from behind you to the floor */
  if(!ast&&K.sq&&e>.02){const r=3,s0=k.d[r];for(let i=0;i<=NA;i++){const a=(k.U[i]-.5)*6.283185,b=smooth(.25,-.75,Math.cos(a))*Math.min(1,e*1.5),q=(r*N1+i)*3;if(b<=0)continue;const ox=P[q]-pe[12],oz=P[q+2]-pe[14],ol=Math.hypot(ox,oz)||1;
      for(let j=r+1;j<NR;j++){const o=(j*N1+i)*3,h=(k.d[j]-s0)*(1-.25*(1-b)),y=P[q+1]-h*.97,m=h*.16+Math.max(0,.012-y)*.45;P[o]=lerp(P[o],P[q]+ox/ol*m,b);P[o+1]=lerp(P[o+1],Math.max(.012+.004*Math.sin(i*.5+j),y),b);P[o+2]=lerp(P[o+2],P[q+2]+oz/ol*m,b);}}}
  /* ---- last of all, nothing of a leg comes through ---- */
  const lo=2*N1*3,hi=NR*N1*3;
  for(const l of _skL)for(const[A,T,len,s0]of[[l.H,l.t,LT,0],[l.K,l.s,LS,LT]]){const ax=A[0],ay=A[1],az=A[2],tx=T[0],ty=T[1],tz=T[2];for(let o=s0?lo:N1*3;o<hi;o+=3){const x=P[o]-ax,y=P[o+1]-ay,z=P[o+2]-az,u=x*tx+y*ty+z*tz;if(u<-.02||u>len+.03)continue;const vx=x-tx*u,vy=y-ty*u,vz=z-tz*u,d2=vx*vx+vy*vy+vz*vz;if(d2>.0121)continue;const s=s0+u,R=(s<.45?s<.16?lerp(.096,.087,s/.16):lerp(.087,.0625,(s-.16)/.29):s<.665?.0665:.058)*lg+.007;if(d2<R*R){const d=Math.sqrt(d2)||1e-4,m=(R-d)/d;P[o]+=vx*m;P[o+1]+=vy*m;P[o+2]+=vz*m;}}}
  for(const l of _skL){const R=.0715*lg+(K.sq?.030:.021);for(let o=lo;o<hi;o+=3){const x=P[o]-l.K[0],y=P[o+1]-l.K[1],z=P[o+2]-l.K[2],d2=x*x+y*y+z*z;if(d2<R*R){const d=Math.sqrt(d2)||1e-4,m=(R-d)/d;P[o]+=x*m;P[o+1]+=y*m;P[o+2]+=z*m;}}}
  /* nor of what's being sat on */
  if(e>0||K.sq){const M=c.pelvis.matrix.elements;for(let o=lo;o<hi;o+=3){const x=P[o]-M[12],y=P[o+1]-M[13],z=P[o+2]-M[14],a=(x*M[0]+y*M[1]+z*M[2])/.180,b=(x*M[4]+y*M[5]+z*M[6]+.030)/.120,d=(x*M[8]+y*M[9]+z*M[10]-.006)/.138,q2=a*a+b*b+d*d;if(q2<1&&q2>.04){const m=1/Math.sqrt(q2)-1;P[o]+=(a*M[0]*.180+b*M[4]*.120+d*M[8]*.138)*m;P[o+1]+=(a*M[1]*.180+b*M[5]*.120+d*M[9]*.138)*m;P[o+2]+=(a*M[2]*.180+b*M[6]*.120+d*M[10]*.138)*m;}}}
  /* the hem's turned up inside, so it isn't as thin as paper */
  for(let i=0;i<=NA;i++){const o=((NR-1)*N1+i)*3,b=((NR-2)*N1+i)*3,n=(NR*N1+i)*3,h=(NR-1)*N1*3,m=(Math.floor(NA/2)+i)%NA*3,dx=P[h+m]-P[o],dy=P[h+m+1]-P[o+1],dz=P[h+m+2]-P[o+2],l=Math.hypot(dx,dy,dz)||1,ux=P[b]-P[o],uy=P[b+1]-P[o+1],uz=P[b+2]-P[o+2],ul=Math.hypot(ux,uy,uz)||1;P[n]=P[o]+dx/l*.007+ux/ul*.006;P[n+1]=P[o+1]+dy/l*.007+uy/ul*.006;P[n+2]=P[o+2]+dz/l*.007+uz/ul*.006;}
  /* ---- normals, and off it goes ---- */
  const pa=K.m.geometry.attributes.position,na=K.m.geometry.attributes.normal,pp=pa.array,nn=na.array;
  for(let j=0;j<=NR;j++){const u=(j?j-1:0)*N1,v=(j<NR?j+1:j)*N1;for(let i=0;i<=NA;i++){const o=(j*N1+i)*3,a=(j*N1+(i?i-1:NA-1))*3,b=(j*N1+(i<NA?i+1:1))*3,e0=(u+i)*3,e1=(v+i)*3,ax=P[b]-P[a],ay=P[b+1]-P[a+1],az=P[b+2]-P[a+2],bx=P[e1]-P[e0],by=P[e1+1]-P[e0+1],bz=P[e1+2]-P[e0+2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const l=Math.sqrt(x*x+y*y+z*z);pp[o]=P[o];pp[o+1]=P[o+1];pp[o+2]=P[o+2];if(l>1e-9){nn[o]=x/l;nn[o+1]=y/l;nn[o+2]=z/l;}}}
  pa.needsUpdate=na.needsUpdate=true;
  if(K.b){const b=k.bit,q0=K.b.geometry.attributes.position,q1=K.b.geometry.attributes.normal,a=q0.array,m=q1.array;for(let v=0;v<b.at;v++){const o=(b.row[v]*N1+b.col[v])*3,f=b.f[v],e=b.e[v],w0=(1-f)*(1-e),w1=(1-f)*e,w2=f*(1-e),w3=f*e,r=N1*3,S3=(A,x)=>A[o+x]*w0+A[o+3+x]*w1+A[o+r+x]*w2+A[o+r+3+x]*w3;const nx=S3(nn,0),ny=S3(nn,1),nz=S3(nn,2),nl=Math.hypot(nx,ny,nz)||1,X=nx/nl,Y=ny/nl,Z=nz/nl,h=b.z[v*3+2]+.001;
      let ux=pp[o]-pp[o+r],uy=pp[o+1]-pp[o+r+1],uz=pp[o+2]-pp[o+r+2];const ud=ux*X+uy*Y+uz*Z;ux-=X*ud;uy-=Y*ud;uz-=Z*ud;const ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;const lx=uy*Z-uz*Y,ly=uz*X-ux*Z,lz=ux*Y-uy*X,n0=b.n[v*3],n1=b.n[v*3+1],n2=b.n[v*3+2];
      a[v*3]=S3(pp,0)+X*h;a[v*3+1]=S3(pp,1)+Y*h;a[v*3+2]=S3(pp,2)+Z*h;m[v*3]=lx*n0+ux*n1+X*n2;m[v*3+1]=ly*n0+uy*n1+Y*n2;m[v*3+2]=lz*n0+uz*n1+Z*n2;}q0.needsUpdate=q1.needsUpdate=true;}}
/* a leg either side of something. The skirt is as good as split: each half goes over the top of its own thigh and hangs down
   outside, the middle of the front is gathered in the lap and the middle of the back is sat on */
function skirtAstride(K,P,lg,tm,v){const c=K.c,S=K.S,k=K.k,NA=k.NA,N1=k.N1,NR=k.NR,LT=LEG[0],pe=c.pelvis.matrix.elements,bike=K.ast===1,L=Math.min(S.L,LT),fl=Math.min(1,v/16)*(1-S.st*.6);
  if(!bike){skirtCurtain(K,P,lg,tm,fl);return;}
  const Xp=[pe[0],pe[1],pe[2]],fr=_skL.map((l,i)=>{const F=[];for(let j=2;j<NR;j++){const s=k.d[j]/S.L*L;F.push(s);}return F;}),up=[0,1,0];
  const fold=S.pl?0:1,hx=(_skL[0].H[0]+_skL[1].H[0])/2;
  for(let i=0;i<=NA;i++){const u=k.U[i]-.5,sd=u>0?1:0,l=_skL[sd],sg=sd?1:-1,U=Math.abs(u)*2,mid=1-smooth(0,bike?.17:.10,U),back=smooth(.80,1,U),B0=lerp(bike?-1.02:-1.30,2.75,U),reach=lerp(lerp(1,.20,Math.pow(mid,.8)),.30,back),ph=u*6.283185;
    for(let j=2;j<NR;j++){const s=fr[0][j-2]*reach,g=(k.d[j]-.03)/(S.L-.03),kb=smooth(LT-.075,LT+.075,s);
      const T=skN(skMix(l.t,l.s,kb)),dx=skDot(Xp,T),X=skN([Xp[0]-T[0]*dx,Xp[1]-T[1]*dx,Xp[2]-T[2]*dx]),N=[X[1]*T[2]-X[2]*T[1],X[2]*T[0]-X[0]*T[2],X[0]*T[1]-X[1]*T[0]];
      const n=s<LT?s:LT,m=s<LT?0:s-LT,cx=l.H[0]+l.t[0]*n+l.s[0]*m,cy=l.H[1]+l.t[1]*n+l.s[1]*m,cz=l.H[2]+l.t[2]*n+l.s[2]*m,sb=Math.sin(B0),cb=Math.cos(B0),rx=skWid(SKWT,s)*lg,rn=skWid(SKDT,s)*lg;
      let r=Math.sqrt(rx*rx*sb*sb+rn*rn*cb*cb)+.010+(bike?.032:.024)*g*smooth(-.4,.9,B0)+k.o[j]*.7;
      if(fold)r+=(.004+.010*g)*(1+Math.cos(S.nf*(ph+.1*Math.sin(2*ph+1.3))+g*1.1))*.5*S.fu*(1-back)*(1-mid*.5)*(S.nf>8?1:.8);else r+=k.F[i]*.009*g*(1-back);
      /* the wind gets under the edge */
      if(fl>.02&&B0>.2)r+=fl*g*g*.012*(1+Math.sin(tm*21+ph*5-g*3))*smooth(.2,1.0,B0)*(1-back);
      const sx=B0>1.5?lerp(sb,1,.85*(1-back)):sb;let x=cx+(X[0]*sg*sx+N[0]*cb)*r,y=cy+(X[1]*sg*sx+N[1]*cb)*r,z=cz+(X[2]*sg*sx+N[2]*cb)*r;
      /* the outside hangs a bit lower than the leg does */
      y-=((bike?.060:.085)+.13*(S.fu-1))*smooth(.8,1.9,B0)*(1-back)*smooth(.08,.26,s)*(1-smooth(LT-.12,LT+.06,s));
      const w=smooth(.0,.15,k.d[j]),o=(j*N1+i)*3,o0=(N1+i)*3,h=smooth(.14,0,U);x=lerp(x,hx,h);if(back>0)x=lerp(x,hx,smooth(.93,1,U));
      P[o]=lerp(P[o0],x,w);P[o+1]=lerp(P[o0+1]-k.d[j]*.75,y,w);P[o+2]=lerp(P[o0+2],z,w);}}}
/* on a horse, wooden or not: the front goes along the thigh and down over the knee, and all the rest hangs down the side from
   wherever it left the leg, like a curtain, outside the leg and well clear of the ribs */
function skirtCurtain(K,P,lg,tm,fl){const c=K.c,S=K.S,k=K.k,N1=k.N1,NR=k.NR,LT=LEG[0],pe=c.pelvis.matrix.elements,Xp=[pe[0],pe[1],pe[2]],hx=(_skL[0].H[0]+_skL[1].H[0])/2,
    Q=_skL.map((l,n)=>{const sg=n?1:-1,T=l.t,dx=skDot(Xp,T),X=skN([Xp[0]-T[0]*dx,Xp[1]-T[1]*dx,Xp[2]-T[2]*dx]),N=[X[1]*T[2]-X[2]*T[1],X[2]*T[0]-X[0]*T[2],X[0]*T[1]-X[1]*T[0]],f=skN([T[0],0,T[2]]),o=skN([sg*Xp[0],0,sg*Xp[2]]);return{l,sg,T,X,N,f,o,kl:Math.abs(l.K[0]-hx)+.075*lg};});
  for(let i=0;i<=k.NA;i++){const u=k.U[i]-.5,U=Math.abs(u)*2,{l,sg,T,X,N,f,o,kl}=Q[u>0?1:0],back=smooth(.84,1,U),sA=LT*(1-clamp((U-.20)/.62,0,1)),b0=lerp(-1.30,1.05,Math.min(1,U/.30)),lap=smooth(.08,0,U),sb=Math.sin(b0),cb=Math.cos(b0),q=clamp((U-.05)/.36,0,1),ox=lerp(f[0],o[0],q),oz=lerp(f[2],o[2],q),ol=Math.hypot(ox,oz)||1;
    for(let j=2;j<NR;j++){const d=k.d[j]*lerp(1,.30,back)*lerp(1,.22,lap)*lerp(1,.80,smooth(.52,.84,U)),g=(k.d[j]-.03)/(S.L-.03),s=d<sA-.07?d:d>sA+.07?sA:d-(d-sA+.07)*(d-sA+.07)/.28,rest=d-s,rx=skWid(SKWT,s)*lg,rn=skWid(SKDT,s)*lg,r=Math.sqrt(rx*rx*sb*sb+rn*rn*cb*cb)+.011+k.o[j]*.7,w1=Math.min(1,rest/(r*1.2)),dx=rest-r*.9,dn=dx<-.05?0:dx>.05?dx:(dx+.05)*(dx+.05)/.2;
      let vx=lerp(X[0]*sg*sb+N[0]*cb,ox/ol,w1),vy=lerp(X[1]*sg*sb+N[1]*cb,0,w1),vz=lerp(X[2]*sg*sb+N[2]*cb,oz/ol,w1);const vl=Math.hypot(vx,vy,vz)||1;
      const fd=(S.nf?k.fo[j*N1+i]*.5*(.005+.026*g*(S.fu-1)/.4+.006*g):k.F[i]*.010*g)*(1-back),wv=fl>.02?fl*g*g*.05*(.6+Math.sin(tm*13+u*24-g*3))*w1*(1-back):0,R=r+fd+.05*dn+wv;
      let x=l.H[0]+T[0]*s+vx/vl*R,y=l.H[1]+T[1]*s+vy/vl*R-dn,z=l.H[2]+T[2]*s+vz/vl*R;
      const lat=(x-hx)*sg,need=(kl+.010+fd+.04*dn)*smooth(0,.16,rest)*smooth(.14,.34,U)*(1-back);if(lat<need)x=hx+sg*need;
      if(lap>0)x=lerp(x,hx,lap);if(back>0)x=lerp(x,hx,smooth(.94,1,U));const w=smooth(.0,.13,k.d[j]),O=(j*N1+i)*3,O0=(N1+i)*3;P[O]=lerp(P[O0],x,w);P[O+1]=lerp(P[O0+1]-k.d[j]*.6,y,w);P[O+2]=lerp(P[O0+2],z,w);}}}
/* for bakeInto (mall.js), which only knows about coloured corners: the cloth again, finer, with the picture's colours on it */
function skirtBaked(c){const K=c.skirt;if(!K)return[];skirtNow(c);const k=K.k,g0=K.m.geometry,p=g0.attributes.position.array,n=g0.attributes.normal.array,w=384,h=128,D=skShrunk(K.S,w,h);
  const V=[],N=[],C=[],I=[],m=3,NC=k.NA*2,rows=[];for(let j=0;j<k.NR-1;j++)for(let t=0;t<m;t++)rows.push([j,t/m]);rows.push([k.NR-2,1]);
  for(const[j,f]of rows)for(let i=0;i<=NC;i++){const a=Math.min(k.NA-1,i>>1),e=i/2-a,o=(j*k.N1+a)*3,r=k.N1*3,mix=(A,x)=>lerp(lerp(A[o+x],A[o+3+x],e),lerp(A[o+r+x],A[o+r+3+x],e),f);for(const x of[0,1,2]){V.push(mix(p,x));N.push(mix(n,x));}const u=lerp(k.U[a],k.U[a+1],e),d=lerp(k.d[j],k.d[j+1],f)/K.S.L,y=Math.min(h-1,Math.floor(d*h)),t=(y*w+Math.min(w-1,Math.floor(u*w)))*4;C.push(D[t]/255,D[t+1]/255,D[t+2]/255);}
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<NC;i++){const a=j*(NC+1)+i;I.push(a,a+1,a+NC+1,a+1,a+NC+2,a+NC+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);const out=[g];if(K.b)out.push(K.b.geometry);return out;}

/* ---- in the shops ---- */
/* the tabs along the top: [slot, is it the skirts], leaving out any with nothing in */
const stTabs=()=>{const sh=SHOPFRONT[ST.shop],any=(k,sk)=>{const t=ST.tab,s=ST.sk;ST.tab=k;ST.sk=sk;const n=stItems().length;ST.tab=t;ST.sk=s;return n>0;};return sh.tabs.flatMap(k=>k!=='trousers'&&k!=='jacket'?[[k,false]]:[false,true].filter(sk=>any(k,sk)).map(sk=>[k,sk]));};
/* skirts on a rail, one job each: put a bare rail of the same size there first. list is places in TROUSERS */
function skirtRail(job,b,list,x,y,z,w,rot){list.forEach((i,k)=>job(()=>{const u=lerp(-w/2+.16,w/2-.16,list.length>1?k/(list.length-1):.5);skirtHang(b,i,x+Math.cos(rot)*u,y,z-Math.sin(rot)*u,rot+Math.PI/2-.42);}));}
const skShrunk=(S,w,h)=>{const big=document.createElement('canvas'),c=document.createElement('canvas');big.width=1024;big.height=512;SKPAINT[S.k](big.getContext('2d'),1024,512,S);c.width=w;c.height=h;const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(big,0,0,w,h);return q.getImageData(0,0,w,h).data;};
function skirtHang(b,i,x,y,z,rot){const S=TROUSERS[i].skirt,n=112,m=Math.round(S.L/.015),D=skShrunk(S,n,m),K=new THREE.Color(),W=v=>lerp(.150,S.R*.86,Math.pow(v,.9)),row=j=>{const v=j/m,l=[];for(let q=0;q<=n;q++){const a=(q/n-.5)*6.28319,f=1+.10*v*Math.cos((S.nf||9)*a);l.push([Math.sin(a)*W(v)*f,-.10-v*S.L,Math.cos(a)*(.028+.050*v)*f]);}return l;};
  b.at(x,y,z,rot).st(9);b.tube([0,.045,0],[0,-.03,0],.004,.004,4,0x9ea3a8);b.tube([-.155,-.035,0],[.155,-.035,0],.006,.006,5,0x9ea3a8);b.st(0);for(const s of[-1,1])b.box(s*.125-.010,-.115,-.032,s*.125+.010,-.028,.032,0x2c2a30,true);
  const k0=b.k;for(let j=0;j<=m;j++)row(j).forEach((p,q)=>{const a=(q/n-.5)*6.28319,f=(S.nf||9)*a,o=(Math.min(m-1,j)*n+q%n)*4,h=1+.10*j/m*Math.cos(f)*2.2-.12*(j/m);K.setRGB(D[o]/255*h,D[o+1]/255*h,D[o+2]/255*h);b.v(p[0],p[1],p[2],Math.sin(a)*.4,0,Math.cos(a),K);});for(let j=0;j<m;j++)for(let q=0;q<n;q++){const a=k0+j*(n+1)+q,c=a+n+1;b.i.push(c,c+1,a+1,c,a+1,a);}
  const T=row(0);K.copy(S.c).multiplyScalar(.45);for(let q=1;q<n-1;q+=2)b.tri(T[0],T[q],T[q+2],K);b.m=null;}
