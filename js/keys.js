/* ---------- keys: what does what, and the Controls menu ----------
   The game's own code always asks about the default key ('e', 'b' ...). gameKey(event) turns whatever was really
   pressed into that, so rebinding happens in one place. Arrow keys, Esc and the numbers in menus stay fixed. */
const KEY_GROUPS=[
  ['Riding',[['w','Throttle'],['s','Brake, or walk the bike back'],[' ','Handbrake (on foot: jump)'],['a','Steer left'],['d','Steer right'],['q','Indicate left'],['e','Indicate right (on foot: use)'],['l','Lights: dipped, full beam, off'],['x','Speed limiter off'],['h','Horizon lock (on foot: hat, scarf, gloves. By the bike: fittings, horn)'],['c','Look straight ahead'],['r','Ring recovery']]],
  ['Out and about',[['b','Get off or on the bike'],['f','Refuel (hold)'],['shift','Run'],['tab','Phone'],['m','Full map'],['k','Camera, or drawing in your notebook'],['n','Notebook, on foot'],['v','See yourself, or not'],['t','Torch or lantern, on foot'],['z','Look closer (hold)']]],
  ['Sound',[['1','Radio dial (beside the bike: next station)'],['[','Radio quieter'],[']','Radio louder']]],
  ['With a mate',[['g','Beep. On foot: tap to wave, hold for the wheel'],['j','Join their delivery'],['u','Hop to where they are']]],
  ['Game',[['p','Pause']]]];
/* and the one that stays where it is */
const KEY_FIXED=[['Sound','Mute everything','Ctrl + M']];
const KEY_IDS=KEY_GROUPS.flatMap(g=>g[1].map(r=>r[0])),BIND={};let UNBIND={};
const resetBinds=()=>{for(const k of KEY_IDS)BIND[k]=k;};resetBinds();
const CODES={BracketLeft:'[',BracketRight:']',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`',IntlBackslash:'\\',Space:' '};
/* the key pressed, the same whether or not Shift is held */
function rawKey(e){const c=e.code||'';if(CODES[c])return CODES[c];if(/^Digit\d$/.test(c))return c[5];return(e.key||'').toLowerCase();}
const canBind=k=>k&&!/^(escape|arrow.*|enter|control|alt|altgraph|meta|contextmenu|capslock|dead|process|unidentified|f\d+|[2-9]|0)$/.test(k);
try{const d=JSON.parse(localStorage.getItem('lm-keys')||'{}'),seen=new Set();for(const k of KEY_IDS)if(typeof d[k]==='string'&&canBind(d[k]))BIND[k]=d[k];
  if(KEY_IDS.some(k=>seen.has(BIND[k])||!seen.add(BIND[k])))resetBinds();}catch(_){resetBinds();}
const reindex=()=>{UNBIND={};for(const k of KEY_IDS)UNBIND[BIND[k]]=k;};reindex();
/* '' when the key used to do something but has been moved elsewhere */
function gameKey(e){const k=rawKey(e);return UNBIND[k]!==undefined?UNBIND[k]:BIND[k]!==undefined?'':k;}
const keyName=k=>({' ':'Space',tab:'Tab',shift:'Shift',backspace:'Backspace',delete:'Delete',insert:'Insert',home:'Home',end:'End',pageup:'Page Up',pagedown:'Page Down'})[k]||(k.length===1?k.toUpperCase():k[0].toUpperCase()+k.slice(1));
const keyLabel=id=>keyName(BIND[id]);
/* hints are written with the default keys ("E: Order", "Press B", "(B)", "{w}"): show the ones really in use */
function keyText(s){if(!s)return s;const sw=c=>{const id=c.toLowerCase();return BIND[id]!==undefined?keyLabel(id):c;};
  return String(s).replace(/\{(.|shift|tab)\}/g,(m,c)=>BIND[c]!==undefined?keyLabel(c):m).replace(/(^|· {1,2}| {2})([A-Z])(?=: )/g,(m,a,c)=>a+sw(c)).replace(/\b(press|presses|hold) ([A-Z])\b/gi,(m,a,c)=>/[A-Z]/.test(c)?a+' '+sw(c):m).replace(/\(([A-Z])\)/g,(m,c)=>'('+sw(c)+')').replace(/(^|· )([GJ])(?= to )/g,(m,a,c)=>a+sw(c));}
{
  const ov=$('keysOv'),list=$('keyList'),note=$('keyNote'),btns=new Map();let wait=null,from=null;
  const say=t=>note.textContent=t||'Click a key, then press the one you want. If it\'s already taken, the two swap over.';
  const paint=()=>{for(const[id,b]of btns){b.textContent=wait===id?'Press a key':keyLabel(id);b.classList.toggle('on',wait===id);b.classList.toggle('mod',BIND[id]!==id);}const n=$('boardNote');if(n)n.textContent='Press a number or click to choose · Esc or '+keyLabel('e')+' to close';};
  const save=()=>{reindex();try{localStorage.setItem('lm-keys',JSON.stringify(BIND));}catch(_){}paint();};
  for(const[title,rows]of KEY_GROUPS){const s=document.createElement('section'),h=document.createElement('h3');h.textContent=title;s.appendChild(h);
    for(const[id,what]of rows){const r=document.createElement('div'),t=document.createElement('span'),b=document.createElement('button');r.className='kr';t.textContent=what;b.type='button';b.setAttribute('aria-label',what+': change key');b.onclick=()=>{wait=wait===id?null:id;say(wait?'Press a key for "'+what+'", or Esc to leave it as it was.':'');paint();};btns.set(id,b);r.append(t,b);s.appendChild(r);}
    for(const[q,what,k]of KEY_FIXED)if(q===title){const r=document.createElement('div'),t=document.createElement('span'),b=document.createElement('button');r.className='kr';t.textContent=what;b.type='button';b.disabled=true;b.style.opacity='.75';b.textContent=k;r.append(t,b);s.appendChild(r);}
    list.appendChild(s);}
  const close=()=>{wait=null;ov.hidden=true;if(from)from.focus();};
  const open=b=>{from=b;wait=null;say();paint();ov.hidden=false;$('keysDone').focus();};
  for(const id of['keysA','keysB'])$(id).onclick=()=>open($(id));
  $('keysDone').onclick=close;$('keysReset').onclick=()=>{resetBinds();wait=null;save();say('Back to the original keys.');};
  /* while the menu is up it hears every key first, so nothing happens in the game behind it */
  addEventListener('keydown',e=>{if(ov.hidden)return;e.stopImmediatePropagation();const k=rawKey(e);
    if(!wait){if(k==='escape'){e.preventDefault();close();}return;}
    e.preventDefault();if(e.repeat)return;const id=wait,b=btns.get(id);if(k==='escape'){wait=null;say();paint();return;}
    if(!canBind(k)){say(keyName(k)+' can\'t be used. Try another, or Esc to leave it as it was.');return;}
    const old=UNBIND[k],was=BIND[id];BIND[id]=k;if(old!==undefined&&old!==id)BIND[old]=was;wait=null;save();
    say(old!==undefined&&old!==id?'Swapped with "'+KEY_GROUPS.flatMap(g=>g[1]).find(r=>r[0]===old)[1]+'", which is now '+keyName(was)+'.':'');
    b.blur();addEventListener('keyup',()=>setTimeout(()=>b.focus(),0),{once:true});},true);
  paint();say();
}
