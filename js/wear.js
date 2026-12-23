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
function wearTick(dt){if(WEAR.on&&((WEAR.t-=dt)<0||!P.foot||boardOpen||phoneOpen||paused))wearShow(false);}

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
  L.push({label:'Done',sub:'',act:()=>closeBoard()});openMenu(msg||'Your bike',L);}
function hornMenu(msg){const L=HORNS.map((h,i)=>({label:h[1],sub:h[2],price:i===HORN?'On the bike':'Fit',act:()=>{HORN=i;try{localStorage.setItem('lm-horn',i);}catch(_){}sfx(hornOf(i),hornOf(i)==='cow-bell'?6:.6);hornMenu(h[1]+' fitted');}}));L.push({label:'Back',sub:'',act:()=>kitMenu()});openMenu(msg||'Horn',L);}
