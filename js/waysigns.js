/* ================= which way at the junctions =================
   A board on your side of the road before every junction between numbered roads, in every country: an arrow, the road and what it comes to first. Nobody wrote
   them: they're worked out from the same map as the GPS (js/am/graph.js), so a new road gets its signs by being there.
     WSJ     the junctions: {x,z, in: [the roads that come up to it], out: [the ways off]}. A roundabout is one junction, however many places it has
     wsFar   from one junction to every town, and which way off it each is quickest by
     wsMake  the boards for one junction, put up when you're within a kilometre or so and left up
   The motorway's own blue boards (towns.js) and the painted ones by hand in Dalmalio (dmsigns.js) stay, and these keep clear of them. */
const WSJ=[],WS={t:0,ok:false,put:[]},WSMAIN=/^[A-Z]{1,2}\d+$/;
/* each country's colours: the board, its letters, the box a road number's in, and the number */
const WSCOL={aldmoor:['#0f5a3c','#ffffff','#0f5a3c','#ffd84a'],norvale:['#8a2434','#fff6e0','#fff6e0','#8a2434'],dalmalio:['#1f5fa0','#ffffff','#ffffff','#1f5fa0'],tortanya:['#1d6f74','#fff4d8','#f0c04a','#2a2018'],altanuur:['#7a5226','#fff2d6','#fff2d6','#7a3a20'],yunhai:['#8e1f22','#fff6e2','#f0d8a0','#8e1f22']};
const wsGo=(e,n)=>e.a===n?e.fwd:e.bwd,wsEnd=(e,n)=>e.a===n?e.b:e.a;
function wsFind(){const done=new Set();for(const n of GNODES){if(done.has(n))continue;const C=new Set([n]);
    /* all the way round a roundabout, and anything a few steps from anything else */
    for(const q of C)for(const e of q.out)if(e.r.cls==='roundabout'||e.len<45&&WSMAIN.test(e.r.name))C.add(wsEnd(e,q));
    for(const q of C)done.add(q);let x=0,z=0;for(const q of C){x+=q.x/C.size;z+=q.z/C.size;}
    const out=[],inn=[];for(const q of C)for(const e of q.out){const o=wsEnd(e,q);if(C.has(o)&&e.len<140||e.r.cls==='roundabout'||e.r.cls==='ferry'||e.r.cls==='track'||e.r.tunnel&&e.len<60)continue;const main=WSMAIN.test(e.r.name)&&e.r.cls!=='motorway',slip=e.r.cls==='slip';if(!main&&!slip)continue;
      if(wsGo(e,q))out.push({e,n:q,slip});if(main&&wsGo(e,o)&&e.len>70)inn.push({e,n:q});}
    if(inn.length&&out.length>2)WSJ.push({x,z,in:inn,out});}}
/* quickest from here to everywhere, remembering which way we set off and the first numbered road on the way */
let _wsAt=null;function wsFar(J){if(!_wsAt)_wsAt=PLACES.map(p=>{let b=null,bd=1e12;for(const n of GNODES){if(!n.out.some(e=>e.r.cls!=='slip'&&e.r.cls!=='motorway'&&e.r.cls!=='track'))continue;const d=(n.x-p.x)**2+(n.z-p.z)**2;if(d<bd){bd=d;b=n;}}return b;});
  const T=new Map(),Q=[],put=(n,t,d,o,nm)=>{const h=T.get(n);if(h&&h.t<=t)return;T.set(n,{t,d,o,nm});Q.push([t,n]);let i=Q.length-1;while(i>0){const p=(i-1)>>1;if(Q[p][0]<=Q[i][0])break;[Q[p],Q[i]]=[Q[i],Q[p]];i=p;}},nmOf=(e,nm)=>nm||(WSMAIN.test(e.r.name)?e.r.name:'');
  J.out.forEach((o,k)=>put(wsEnd(o.e,o.n),o.e.time,o.e.len,k,nmOf(o.e,'')));
  while(Q.length){const[t,n]=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let i=0;for(;;){let m=i;for(const c of[2*i+1,2*i+2])if(c<Q.length&&Q[c][0]<Q[m][0])m=c;if(m===i)break;[Q[m],Q[i]]=[Q[i],Q[m]];i=m;}}
    const h=T.get(n);if(t>h.t+1e-6)continue;for(const e of n.out)if(wsGo(e,n))put(wsEnd(e,n),h.t+e.time*(e.r.cls==='track'?4:1),h.d+e.len,h.o,nmOf(e,h.nm));}
  /* what each way off comes to: the first place, and the first real town after it */
  const L=J.out.map(()=>[]);PLACES.forEach((p,i)=>{const h=T.get(_wsAt[i]);if(h&&Math.hypot(p.x-J.x,p.z-J.z)>p.R*.7)L[h.o].push({n:p.name,big:p.type!=='village',d:h.d,nm:h.nm});});
  for(const l of L)l.sort((a,b)=>a.d-b.d);return L.map(l=>{if(!l.length)return l;const r=[l[0]],t=l.find((q,i)=>i&&q.big&&q.d<60000);if(t)r.push(t);return r;});}
/* rows: [angle, road, [names]]. The letters are as big as the board will take: 82 dots to the metre, so the names are over half a metre high */
function wsBoard(rows,C){const RH=rows.map(r=>r[2].length*60+26),H=RH.reduce((a,b)=>a+b,0)+22,Wd=600;return{w:Wd/82,h:H/82,m:new THREE.MeshLambertMaterial({map:canTex(Wd,H,g=>{g.fillStyle=C[0];g.fillRect(0,0,Wd,H);g.strokeStyle=C[1];g.lineWidth=6;g.strokeRect(8,8,Wd-16,H-16);let y=11;g.textBaseline='middle';
    rows.forEach(([a,road,ns],i)=>{const c=y+RH[i]/2;if(i){g.lineWidth=3;g.beginPath();g.moveTo(11,y);g.lineTo(Wd-11,y);g.stroke();}
      g.save();g.translate(52,c);g.rotate(a);g.lineWidth=14;g.lineCap='butt';g.lineJoin='miter';g.beginPath();g.moveTo(0,33);g.lineTo(0,-20);g.stroke();g.fillStyle=C[1];g.beginPath();g.moveTo(0,-40);g.lineTo(27,-8);g.lineTo(-27,-8);g.closePath();g.fill();g.restore();
      let x=98;if(road){g.font='800 42px Rubik, sans-serif';const w=g.measureText(road).width+18,mw=/^M/.test(road);g.fillStyle=mw?'#0f4f9e':C[2];g.fillRect(x,c-28,w,56);if(mw){g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(x,c-28,w,56);g.strokeStyle=C[1];}g.fillStyle=mw?'#fff':C[3];g.textAlign='center';g.fillText(road,x+w/2,c+2);x+=w+14;}
      ns.forEach(([n,d],k)=>{const Y=c+(k-(ns.length-1)/2)*60+2;g.fillStyle=C[1];g.textAlign='right';g.font='800 46px Rubik, sans-serif';g.fillText(d,Wd-22,Y);const mx=Wd-22-g.measureText(d).width-14-x;let s=54;do g.font='700 '+s+'px Rubik, sans-serif';while(g.measureText(n).width>mx&&(s-=2)>20);g.textAlign='left';g.fillText(n,x,Y);});y+=RH[i];});}),emissive:0xffffff,emissiveIntensity:.2})};}
const wsKm=d=>d<950?'½':String(Math.round(d/1000));
function wsMake(J){J.up=[];const L=wsFar(J),C=WSCOL[landOf(J.x,J.z)]||WSCOL.aldmoor;
  for(const I of J.in){const r=I.e.r,atA=I.e.a===I.n,s0=atA?I.e.s0:I.e.s1,dir=atA?-1:1,q0=roadPointAt(r,clamp(s0-dir*30,0,r.len)),hx=q0.tx*dir,hz=q0.tz*dir,rows=[];
    J.out.forEach((o,k)=>{if(o.e===I.e||!L[k].length)return;const A=o.e.a===o.n,p=roadPointAt(o.e.r,A?Math.min(o.e.s0+45,o.e.s1):Math.max(o.e.s1-45,o.e.s0));let dx=p.x-J.x,dz=p.z-J.z;if(o.e.r===r&&J.in.length<4&&Math.hypot(dx,dz)<8)return;
      const f=dx*hx+dz*hz,rt=-dx*hz+dz*hx,a=Math.round(Math.atan2(rt,f)/(Math.PI/4))*(Math.PI/4);if(Math.abs(a)>3)return;rows.push([a,L[k][0].nm||(WSMAIN.test(o.e.r.name)?o.e.r.name:''),L[k].map(q=>[q.n,wsKm(q.d)])]);});
    if(rows.length<2)continue;rows.sort((a,b)=>Math.abs(a[0])<.1?-1:Math.abs(b[0])<.1?1:a[0]-b[0]);const B=wsBoard(rows.slice(0,4),C),W=r.wide||r.half;
    /* on the left as you come up, where there's room for it, and nothing in front of it: first at its full size, then smaller and up on the kerb over people's heads, then wherever you'd see most of it */
    let done=false;for(const[K,o0,ph,see]of[[1,1.4,1.4,.95],[.74,1.2,1.5,.95],[.45,.3,2.2,.9],[.74,1.2,1.5,.7],[.45,.3,2.2,.5],[.40,.3,2.2,.2]]){if(done)break;for(const back of[95,80,115,65,140,50,170,185,200,220]){if(done)break;if(back>I.e.len*.62)continue;const p=roadPointAt(r,clamp(s0-dir*back,2,r.len-2)),i=roadIndexAt(r,clamp(s0-dir*back,2,r.len-2));if(r.pts[i].br||r.tunnel)continue;const tx=p.tx*dir,tz=p.tz*dir,w=B.w*K,h=B.h*K,o=W+o0+w/2,x=p.x+tz*o,z=p.z-tx*o,y=groundH(x,z);
      if(Math.abs(y-p.y)>3||waterLevelAt(x,z)!==null)continue;let bad=false;for(const k of[-.5,-.25,0,.25,.5]){const X=x+tz*w*k,Z=z-tx*w*k,q=roadAt(X,Z);if(shellAt(X,Z)||v3Wall(X,Z,y+1.5)||q&&q.d<q.r.half+.2)bad=true;const c=bad?null:collideWorld(X,Z,.35,y+1.8);if(c&&c.hit)bad=true;}
      if(bad||RSIGN.some(q=>Math.hypot(q.g.position.x-x,q.g.position.z-z)<7)||signNear(x,z,Math.atan2(-tx,-tz),see>.8?46:22)||signSeen(r,clamp(s0-dir*back,2,r.len-2),dir,x,z,w)<see)continue;done=true;
      const g=new THREE.Group(),b=new GB();for(const e of[-.36,.36])b.tube([e*w,-3.6,-.05],[e*w,ph+h,-.05],.065,.065,6,0x8f9498);b.box(-w/2-.03,ph-.02,-.03,w/2+.03,ph+h+.02,.03,0x7d868e,true);g.add(new THREE.Mesh(b.build(),furnMat));const f=new THREE.Mesh(new THREE.PlaneGeometry(w,h),B.m);B.m.emissiveMap=B.m.map;f.position.set(0,ph+h/2,.037);g.add(f);
      g.position.set(x,signY(x,z,Math.atan2(-tx,-tz),w,ph),z);g.rotation.y=Math.atan2(-tx,-tz);g.updateMatrixWorld(true);g.traverse(q=>{q.matrixAutoUpdate=false;});scene.add(g);for(const e of[-.36,.36])addCirc(x+tz*w*e,z-tx*w*e,.12);WS.put.push([x,z]);signReg(g,w,h,ph);J.up.push(g);}}
    if(!J.up.length||J.up[J.up.length-1].children[1].material!==B.m){B.m.map.dispose();B.m.dispose();}}}
function wsTick(dt){if((WS.t-=dt||.016)>0)return;WS.t=.35;if(!WS.ok){WS.ok=true;wsFind();return;}const x=bodyX(),z=bodyZ();let made=false;
  for(const J of WSJ){const d=Math.hypot(J.x-x,J.z-z);if(!J.up){if(!made&&d<1100&&landReady(landOf(J.x,J.z))){made=true;wsMake(J);}continue;}const v=d<1200;for(const g of J.up)g.visible=v;}}
{const f=updateSit;updateSit=function(dt,live){f(dt,live);wsTick(dt);};}
