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
function wearKey(k,rep){if(k==='h'&&P.foot){if(!rep)wearShow(!WEAR.on);return true;}if(WEAR.on&&/^[1-3]$/.test(k)){if(!rep)wearPick(+k-1);return true;}return false;}
function wearTick(dt){if(WEAR.on&&((WEAR.t-=dt)<0||!P.foot||boardOpen||phoneOpen||paused))wearShow(false);}
