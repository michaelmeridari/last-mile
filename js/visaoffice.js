/* ---------- the small visa offices: one on the way into the border post, one by the station at Larch Cross ----------
   The same form, fee and stamp as the embassy (visa.js), for whoever set off without one. A hut with an open front: a counter,
   somebody behind it, two chairs and a heater. Each has its own axes: x across the front, z 0 at the threshold and minus inside.
     VOFF            the huts: {k,x,z,y,rot,W(lx,lz),L(x,z)}
     visaDesk()      the one whose counter you're standing at
     visaNear(x,z)   the nearest one, for "it's just over there" */
const VOFF=[],VOW=2.7,VOD=4.3;
{const put=(k,x,z,rot,y)=>{const c=Math.cos(rot),s=Math.sin(rot);VOFF.push({k,x,z,rot,y,W:(a,b)=>[x+a*c+b*s,z-a*s+b*c],L:(u,v)=>{const dx=u-x,dz=v-z;return[dx*c-dz*s,dx*s+dz*c];}});};
 const p=norPost();
 if(p){/* left of the road as you ride up, short of the concrete blocks, with its front to the road */
   const[x,z]=p.W2(p.H+6.4,-34),[cx,cz]=p.W2(p.H+8.4,-34),r=roadAt(...p.W2(p.H,-34)),y=(r?r.y:groundH(x,z))+.02;addPad(cx,cz,7,y-.02);put('border',x,z,Math.atan2(-p.tz,p.tx),y+.10);}
 const S=typeof STNS!=='undefined'&&STNS[0];if(S&&S.tx!==undefined){const[x,z]=stW(S,13.0,-13.2);put('station',x,z,S.rot,S.y+.10);}
 /* its floor is a floor */
 const c0=courtAt;courtAt=(x,z)=>{const c=c0&&c0(x,z);if(c)return c;for(const o of VOFF){if(Math.abs(x-o.x)>9||Math.abs(z-o.z)>9)continue;const[a,b]=o.L(x,z);if(Math.abs(a)<VOW&&b<.9&&b>-VOD)return{s:{y:o.y-.07-(b>0?.10*b/.9:0)}};}return null;};
 for(const o of VOFF){const R=(a,b,hw,hd)=>{const[x,z]=o.W(a,b);addRect(x,z,hw,hd,o.rot);};R(0,-VOD,VOW,.12);for(const s of[-1,1]){R(s*VOW,-VOD/2,.12,VOD/2);R(s*2.05,-.05,.62,.10);}R(0,-2.45,VOW,.30);{const[x,z]=o.W(0,-VOD/2);addRoof(x,z,VOW+.4,VOD/2+.7,o.rot);}soon({x:o.x,z:o.z},()=>visaHut(o));}}
function visaHut(o){const G=new THREE.Group(),p=new GB(),w=VOW,d=VOD,H=2.7,CR=0xe8dcc2,TM=0x7a4a2c,DK=0x5a3420,MA=NVC.red,YE=NVC.yel,B=(...a)=>p.box(...a,true);G.position.set(o.x,o.y,o.z);G.rotation.y=o.rot;scene.add(G);
 /* floor and step, walls boarded inside and out, a chalet roof with a deep front */
 p.box(-w-.15,-1.3,-d-.15,w+.15,-.005,.05,0x8f8a80);p.box(-w,-.02,-d,w,0,0,0x9a7048);for(let k=1;k<12;k++)B(-w,.001,-k*.36-.006,w,.003,-k*.36+.006,0x6a4828);p.quad([-1.5,-.10,.9],[1.5,-.10,.9],[1.5,0,.04],[-1.5,0,.04],0x8f8a80);
 for(const s of[-1,1]){p.box(s*w-.08,0,-d,s*w+.08,H,0,CR);B(Math.min(s*1.42,s*w),0,-.10,Math.max(s*1.42,s*w),H,.04,CR);B(Math.min(s*1.42,s*w)-.02,0,-.12,Math.max(s*1.42,s*w)+.02,.85,.07,MA);B(s*1.42-.07,0,-.14,s*1.42+.07,H,.09,DK);for(let k=0;k<4;k++)B(s*w-.10,.12,-.55-k*1.05,s*w+.10,.18,-.45-k*1.05,DK);}
 p.box(-w,0,-d-.08,w,H,-d+.08,CR);p.box(-w,2.25,-.10,w,H,.04,CR);
 for(const s of[-1,1])for(const[y0,y1,c]of[[0,.12,0x6e3a22],[.12,.20,0xe8eef4]]){const A=[0,H+1.05+y0,.95],b=[0,H+1.05+y0,-d-.5],c1=[s*(w+.6),H-.12+y0,.95],e=[s*(w+.6),H-.12+y0,-d-.5];s>0?p.quad(A,c1,e,b,c):p.quad(c1,A,b,e,c);if(!y0)s>0?p.quad(c1,A,b,e,DK):p.quad(A,c1,e,b,DK);p.quad([0,H+1.05+y0,.95],[0,H+1.05+y1,.95],[s*(w+.6),H-.12+y1,.95],[s*(w+.6),H-.12+y0,.95],c);p.quad([s*(w+.6),H-.12+y0,.95],[s*(w+.6),H-.12+y1,.95],[0,H+1.05+y1,.95],[0,H+1.05+y0,.95],c);}
 for(const z of[-.03,-d]){p.tri([-w,H,z],[w,H,z],[0,H+1.0,z],CR);p.tri([w,H,z],[-w,H,z],[0,H+1.0,z],CR);}p.box(-w,H-.02,-d,w,H,0,0xdcc9a4);
 /* the counter: pine, a maroon band, a brass rail and what's on it */
 p.box(-w+.08,0,-2.72,w-.08,1.02,-2.22,0x9a6a40);B(-w+.08,.84,-2.215,w-.08,.93,-2.20,MA);p.box(-w+.08,1.02,-2.78,w-.08,1.08,-2.12,DK);
 p.tube([.8,1.08,-2.4],[.8,1.10,-2.4],.07,.07,14,0x2b2b2e,true);p.geo(new THREE.SphereGeometry(.055,12,6,0,6.3,0,1.6),C=>C.setHex(0xd8b24a),new THREE.Matrix4().setPosition(.8,1.10,-2.4));p.tube([.8,1.15,-2.4],[.8,1.175,-2.4],.008,.008,6,0xd8b24a,true);
 for(let k=0;k<4;k++)B(-.12+k*.006,1.08+k*.004,-2.58,.12+k*.006,1.084+k*.004,-2.26,k===3?0xfdfaf0:0xe6dfcc);B(-.62,1.08,-2.60,-.36,1.115,-2.42,0x24282c);p.tube([-.24,1.08,-2.5],[-.24,1.13,-2.5],.05,.05,12,DK,true);p.tube([-.24,1.13,-2.5],[-.24,1.24,-2.5],.02,.028,10,TM,true);
 {const x=1.7;p.tube([x,1.08,-2.45],[x,1.11,-2.45],.05,.045,10,DK,true);p.tube([x,1.11,-2.45],[x,1.50,-2.45],.006,.006,5,0xd8b24a);[MA,YE,MA].forEach((c,k)=>B(x+.006+k*.07,1.35,-2.452,x+.076+k*.07,1.49,-2.448,c));}
 /* drawers behind, two chairs in front, an electric heater, a rug */
 p.box(-w+.1,0,-d+.08,w-.1,.95,-d+.50,0x8a5c36);for(let k=0;k<5;k++)for(const y of[.08,.50]){B(-2.45+k*.99,y,-d+.50,-1.53+k*.99,y+.37,-d+.515,0x9c6c42);B(-2.09+k*.99,y+.17,-d+.515,-1.89+k*.99,y+.20,-d+.54,0xd8b24a);}
 for(const z of[-.75,-1.45]){const x=-w+.42;{const[X,Z]=o.W(x+.03,z);SEATS.push({x:X,y:o.y,z:Z,yaw:o.rot-Math.PI/2});}B(x-.22,.42,z-.22,x+.22,.47,z+.22,TM);B(x-.22,.47,z-.22,x-.17,.95,z+.22,TM);for(const a of[-.18,.18])for(const b of[-.18,.18])B(x+a-.02,0,z+b-.02,x+a+.02,.42,z+b+.02,DK);}
 {const x=w-.32,z=-.95;B(x-.10,.08,z-.34,x+.10,.62,z+.34,0xd8d4ca);for(let k=0;k<3;k++)B(x-.112,.18+k*.14,z-.28,x-.10,.23+k*.14,z+.28,0xff8a3a);}
 B(-.85,.004,-2.05,.85,.014,-.25,MA);for(const s of[-1,1])B(s*.72-.04,.014,-2.05,s*.72+.04,.017,-.25,YE);
 /* the flag outside, and a lamp under the ridge */
 p.tube([-w-.45,-1,.55],[-w-.45,4.9,.55],.045,.035,7,0xd8d8d4);[MA,YE,MA].forEach((c,k)=>B(-w-.42-(k+1)*.42,4.05,.535,-w-.42-k*.42,4.85,.565,c));p.tube([0,H+.62,.70],[0,H+.80,.70],.13,.04,12,0x2b2b2e,true);
 const m=new THREE.Mesh(p.build(),furnMat);m.castShadow=m.receiveShadow=true;G.add(m);
 const sg=signBoard('VISAS','#ffffff','#8a2a3a',2.5,.62,2.35,[]);sg.position.z=.10;G.add(sg);
 picMesh(G,canTex(300,360,(c,W_,H_)=>{c.fillStyle='#f7f1e2';c.fillRect(0,0,W_,H_);norvCrest(c,W_/2,H_*.44,230);c.fillStyle=NVC.redS;c.textAlign='center';c.font='800 34px Rubik, sans-serif';c.fillText('NORVALE',W_/2,H_-30);}),.80,.96,0,1.82,-d+.09).material=new THREE.MeshLambertMaterial({map:G.children[G.children.length-1].material.map});
 {const t=canTex(300,380,(c,W_,H_)=>{alps(c,W_,H_,mulberry(o.k==='border'?5:9),{rows:3,y:.62});c.fillStyle='rgba(92,24,38,.85)';c.fillRect(0,H_-74,W_,74);c.fillStyle='#fff';c.textAlign='center';c.font='italic 800 34px Rubik, sans-serif';c.fillText('Come up and see us',W_/2,H_-27,W_-24);});for(const s of[-1,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(.75,.95),new THREE.MeshLambertMaterial({map:t}));q.position.set(s*(w-.09),1.72,-1.3);q.rotation.y=-s*Math.PI/2;G.add(q);}}
 /* whoever's on */
 const st=o.k==='border'?{kind:'staff',top:0x7a2434,leg:0x24262c,hair:0x8a4a22,skin:.10,size:.98,phase:1}:{kind:'staff',top:0x7a2434,leg:0x24262c,hair:0x2a1c16,skin:.55,size:1.02,phase:3};standing([{...st,x:0,y:0,z:-3.25,yaw:Math.PI,pose:3}],G,true);
 /* light after dark, over the floor and out over the step */
 for(const[z,q]of[[-1.2,5.2],[1.4,6]]){const l=new THREE.Mesh(new THREE.PlaneGeometry(q,q),poolMat);l.rotation.x=-Math.PI/2;l.position.set(0,z<0?.03:-.06,z);l.renderOrder=2;G.add(l);POOLS.add(l);}
 const L=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.16),new THREE.MeshBasicMaterial({color:0xfff0cf}));L.rotation.x=Math.PI/2;L.position.set(0,H-.03,-1.6);G.add(L);}
function visaDesk(){if(!landOpen()||!P.foot||P.inside)return null;for(const o of VOFF){if(Math.abs(FT.x-o.x)>6||Math.abs(FT.z-o.z)>6)continue;const[a,b]=o.L(FT.x,FT.z);if(Math.abs(a)<1.9&&b>-2.4&&b<-.9)return o;}return null;}
const visaNear=(x,z)=>VOFF.filter(o=>Math.hypot(o.x-x,o.z-z)<140)[0]||null;
{const f=borderPrompt;borderPrompt=()=>{const o=visaDesk();return o?(visaOk()?'E: Speak to the clerk':'E: Apply for a visa'):f();};}
{const f=borderUse;borderUse=()=>{if(started&&!boardOpen&&visaDesk()){VF.here=true;embassyMenu();return true;}return f();};}
