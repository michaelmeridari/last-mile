/* ---------- on and off ----------
   H on foot: your hat, scarf and gloves, on or off wherever you are, without a wardrobe. What you took off is remembered,
   so it's the same hat that comes back. Everything else about your clothes is still changed at a wardrobe. */
const WEAR={on:false,t:0,last:{cap:1,scarf:0,gloves:0}},WEAR_K=[['cap','Hat'],['scarf','Scarf'],['gloves','Gloves']],BAREHAND=GLOVES.findIndex(g=>g.bare);
{try{const d=JSON.parse(localStorage.getItem('lm-worn')||'{}');for(const k in WEAR.last){const v=d[k];if(Number.isInteger(v)&&STOCK[k][v]&&owns(k,v))WEAR.last[k]=v;}}catch(_){}
 const c=document.createElement('style');c.textContent=`
#wearP{position:fixed;left:50%;bottom:17%;transform:translateX(-50%);display:flex;gap:8px;padding:10px;border-radius:16px;background:rgba(20,16,42,.90);border:1px solid rgba(255,255,255,.12);color:#fff;font:700 15px/1.25 Rubik,sans-serif;z-index:12;max-width:94vw}
#wearP[hidden]{display:none}#wearP button{display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:center;text-align:left;min-width:158px;min-height:52px;padding:7px 14px 7px 9px;border:0;border-radius:11px;background:#2a2547;color:#fff;font:inherit;cursor:pointer}
#wearP b{grid-row:span 2;width:28px;height:28px;line-height:28px;text-align:center;border-radius:8px;background:rgba(255,255,255,.12)}#wearP small{font:600 13px Rubik,sans-serif;color:#c9c6e4}#wearP button.on b{background:#7cf2a0;color:#14102a}#wearP button.on small{color:#7cf2a0}#wearP button:focus-visible{outline:3px solid #fff;outline-offset:-3px}
@media(max-width:640px){#wearP button{min-width:0;padding-right:9px}}`;document.head.appendChild(c);
 const d=document.createElement('div');d.id='wearP';d.hidden=true;d.setAttribute('role','group');d.setAttribute('aria-label','Hat, scarf and gloves');document.body.appendChild(d);
 WEAR_K.forEach((q,i)=>{const b=document.createElement('button');b.type='button';b.append(Object.assign(document.createElement('b'),{textContent:i+1}),document.createElement('span'),document.createElement('small'));b.onclick=()=>{wearPick(i);b.blur();};d.append(b);});}
/* the number that means "nothing on" */
const wearOff=k=>k==='gloves'?BAREHAND:0,wearHas=k=>LOOK[LOOKS_[k]]!==wearOff(k);
/* what would go back on: what you last wore, or else the newest you own */
function wearNext(k){let v=WEAR.last[k];if(v!==wearOff(k)&&owns(k,v))return v;for(let i=STOCK[k].length-1;i>=0;i--)if(i!==wearOff(k)&&owns(k,i))return i;return-1;}
function wearDraw(){[...$('wearP').children].forEach((b,i)=>{const[k,n]=WEAR_K[i],on=wearHas(k),v=on?LOOK[LOOKS_[k]]:wearNext(k);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.children[1].textContent=v<0?n:STOCK[k][v].n;b.children[2].textContent=v<0?'None yet':on?'On':'Off';});}
function wearShow(v){WEAR.on=v;WEAR.t=7;$('wearP').hidden=!v;if(v)wearDraw();}
function wearPick(i){const[k,n]=WEAR_K[i],s=LOOKS_[k],on=wearHas(k);WEAR.t=7;if(on)WEAR.last[k]=LOOK[s];const v=on?wearOff(k):wearNext(k);if(v<0){toast('You don\'t own a scarf yet','Purl & Ply in Varnholt has a wall of them');return;}
  LOOK=LOOK.slice();LOOK[s]=v;saveStyle();try{localStorage.setItem('lm-worn',JSON.stringify(WEAR.last));}catch(_){}sfx('step-wood',.12);wearDraw();}
/* true when the key was for this */
function wearKey(k,rep){if(k==='h'&&byBike()&&petFacing(P.pos.x,P.pos.z,.35)){if(!rep){wearShow(false);kitMenu();}return true;}if(k==='h'&&P.foot){if(!rep)wearShow(!WEAR.on);return true;}if(WEAR.on&&/^[1-3]$/.test(k)){if(!rep)wearPick(+k-1);return true;}return false;}
/* the lamps you're standing among, on you and on the bikes: everybody else has had it all along. In Festamar off the park's own picture of its lights; in a
   street, off the nearest lamps; under a petrol station's roof, off that */
const LITQ=new THREE.Vector3();let _litI=null,_litN=-1;
function litHere(o){const x=bodyX(),z=bodyZ(),n=FX.night.value;o.set(0,0,0);if(P.inside)return o;
  /* aboard a train, by its lamps: after dark, and in the tunnels */
  {const T=aboardTrain();if(T){const s=.52*Math.max(n,tunnelAt(T.s)?1:0);return o.set(s,s*.87,s*.68);}}
  if(typeof plAboard==='function'&&plAboard()){const s=.42*n;return o.set(s,s*.88,s*.70);}
  if(typeof DMP!=='undefined'&&DMP.near&&Math.abs(x-DMP.X)<259&&Math.abs(z-DMP.Z)<189){if(_litN!==DMP.lampN){_litN=DMP.lampN;try{_litI=dmLC.getContext('2d').getImageData(0,0,520,380).data;}catch(_){_litI=null;}}
    if(_litI){const i=(Math.floor(z-DMP.Z+190)*520+Math.floor(x-DMP.X+260))*4,r=_litI[i]/255,g=_litI[i+1]/255,b=_litI[i+2]/255,k=2.6/(1+2*Math.max(r,g,b));o.set(r*k+.17,g*k+.14,b*k+.18).multiplyScalar(n*.9);}/* and it's never quite dark in Nonna's Attic */if(typeof DMN!=='undefined'&&DMN.inn)o.set(Math.max(o.x,.34),Math.max(o.y,.28),Math.max(o.z,.40));return o;}
  if(n<.02)return o;let s=.05+.62*_sll;const L=LAMPS.get(tileKey(x,z));if(L)for(const q of L){const d=Math.hypot(q.x-x,q.z-z);if(d<13)s+=.40*(1-smooth(2,13,d));}
  for(const q of PUMPS)if(Math.abs(q.x-x)<9&&Math.abs(q.z-z)<9){s+=.55*(1-smooth(3,9,Math.hypot(q.x-x,q.z-z)));break;}s=Math.min(s,.62)*n;return o.set(s,s*.86,s*.64);}
function wearTick(dt){ROOMLIT.uFill.value.lerp(litHere(LITQ),Math.min(1,dt*4));ROOMLIT.uIn.value+=((P.inside||CPK.down?.62*FX.night.value:0)-ROOMLIT.uIn.value)*Math.min(1,dt*6);ROOMLIT.uInP.value.set(bodyX(),bodyZ());myPlate();if(WEAR.on&&((WEAR.t-=dt)<0||!P.foot||boardOpen||phoneOpen||paused))wearShow(false);}

/* ---------- H beside your bike: what's fitted, and what it says to people ----------
   Winter fittings you own go on and off here as well as at a garage. Buying them is still done in Norvale. */
const HORNS=[['coop-horn','The usual horn','Polite. Two notes'],['car-horn','Car horn','Off a saloon that didn\'t need it any more'],['truck-horn','Lorry horn','Bigger than the bike'],['ferry-horn','Ferry horn','They can hear you on the island'],['shop-bell','Shop bell','Ding. Customer'],['cow-bell','Cow bell','Traditional, in places'],['race-beep','Start beep','Three, two, one']];
let HORN=0;try{HORN=clamp(Math.floor(+localStorage.getItem('lm-horn')||0),0,HORNS.length-1);}catch(_){}
const hornOf=i=>SFX[(HORNS[i]||HORNS[0])[0]]?HORNS[i][0]:'coop-horn';
/* a cow bell on the bars rings instead of the usual horn. The recordings of it are faint ones, from across a meadow */
const hornNow=()=>!HORN&&nvBits()&16?5:HORN;
function beep(m,i){if(!m){i=hornNow();const n=hornOf(i);sfx(n,n==='cow-bell'?6:.7);if(i===5)NVX.ring=performance.now();}else{const n=hornOf(i);sfxAt(n,n==='cow-bell'?7:1.2,m.x,m.y+1,m.z);}}
function kitMenu(msg,at){const m=nvBits(),L=NVITEM.filter(q=>NVX.own.has(q.k)).map(q=>{const on=!!(m&NVBIT[q.k]);return{label:q.n,sub:q.s,price:on?'Take off':'Fit',act:()=>{const b=NVBIT[q.k];let n=m;if(on)n&=~b;else{if(b<3)n&=~3;n|=b;}NVX.fit[FLEET[FLT.on].id]=n;nvKeep();sfx('gear-up',.6);kitMenu(q.n+(on?' off':' on'),q.k);}};});
  const h=HORNS[HORN];L.push({label:'Horn: '+h[1].toLowerCase(),sub:h[2],price:'Change',act:()=>hornMenu()});if(!NVX.own.size)L.push({label:'Winter fittings',sub:'Tyres, studs, heated grips, fog lamps, a bell. The garage in Varnholt sells them',price:'None yet',off:true,why:'',act:()=>{}});
  L.push(...bearRow(kitMenu),...(typeof dmToyRow==='function'?dmToyRow(kitMenu):[]),...supRow());L.push({label:'Number plate: '+(PLNAME.on?'your name':'a number'),sub:plateWords(COOP.name,PLNAME.on),price:'Change',act:()=>{PLNAME.on=!PLNAME.on;try{localStorage.setItem('lm-plate',PLNAME.on?'name':'number');}catch(_){}kitMenu('It says '+plateWords(COOP.name,PLNAME.on)+' now');}});
  L.push({label:'Done',sub:'',act:()=>closeBoard()});openMenu(msg||'Your bike',L);}
function hornMenu(msg){const L=HORNS.map((h,i)=>({label:h[1],sub:h[2],price:i===HORN?'On the bike':'Fit',act:()=>{HORN=i;try{localStorage.setItem('lm-horn',i);}catch(_){}sfx(hornOf(i),hornOf(i)==='cow-bell'?6:.6);hornMenu(h[1]+' fitted');}}));L.push({label:'Back',sub:'',act:()=>kitMenu()});openMenu(msg||'Horn',L);}

/* ---------- what's on your number plate: your name, or an ordinary number. Yours to choose, by the bike (H) ---------- */
const PLNAME={on:true,m:null,b:null};try{PLNAME.on=localStorage.getItem('lm-plate')!=='number';}catch(_){}
const plateWords=(name,show)=>{const n=cleanName(name)||'Rider';if(show)return n.toUpperCase();const r=mulberry(shiftHash(n)),L='ABCDEFGHJKLMNPRSTUVWXY',c=()=>L[Math.floor(r()*L.length)];return'LM'+(10+Math.floor(r()*80))+' '+c()+c()+c();};
function namePlate(){const c=document.createElement('canvas');c.width=256;c.height=170;const m=new THREE.Mesh(new THREE.PlaneGeometry(.176,.116),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c)}));m.userData.c=c;return m;}
/* in the colours of whichever country you belong to: [the plate, a band down the left or null] */
const plateCols=k=>k==='norvale'?[0xf6f6f2,0x8a2a3a]:LANDS[k]&&LANDS[k].plate||[0xf2c230,null];
function plateSay(m,t,nat){nat=nat||'aldmoor';if(!m||m.userData.t===t+nat)return;m.userData.t=t+nat;const[pc,band]=plateCols(nat),hx=c=>'#'+c.toString(16).padStart(6,'0'),ink=(pc>>16)*.3+(pc>>8&255)*.59+(pc&255)*.11>125?'#14141a':'#f6f4ec',b=band==null?0:26;const g=m.userData.c.getContext('2d'),w=256,h=170;g.fillStyle=hx(pc);g.fillRect(0,0,w,h);if(b){g.fillStyle=hx(band);g.fillRect(0,0,b,h);}g.strokeStyle=ink;g.lineWidth=5;g.strokeRect(7,7,w-14,h-14);g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
  const L=/^LM\d\d /.test(t)?t.split(' '):[t];let q=L.length>1?72:92;do g.font='900 '+q+'px Rubik, sans-serif';while(L.some(l=>g.measureText(l).width>222-b)&&--q>16);L.forEach((l,i)=>g.fillText(l,(w+b)/2,h/2+4+(L.length>1?(i-.5)*72:0)));m.material.map.needsUpdate=true;}
/* on your own bike as well */
function myPlate(){if(!OWNBIKE)return;if(!PLNAME.m)PLNAME.m=namePlate();const k=OWNBIKE.pk;if(PLNAME.b!==k){PLNAME.b=k;k.g.add(PLNAME.m);matePlate(PLNAME.m,k);}plateSay(PLNAME.m,plateWords(COOP.name,PLNAME.on),NATION);}
