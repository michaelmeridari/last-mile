/* ---------- what you've earned stays yours: money, reputation, loan, fuel and the state of the bike are kept in this browser ---------- */
{const nums={cash:[-1e5,1e8],rep:[0,1e6],done:[0,1e7],loan:[0,1e6],dmg:[0,100],fuel:[0,100]};let was='';
 try{const o=JSON.parse(localStorage.getItem('lm-purse')||'null');if(o){for(const k in nums)if(typeof o[k]==='number'&&isFinite(o[k]))P[k]=clamp(o[k],...nums[k]);if(Array.isArray(o.ledger))P.ledger=o.ledger.filter(e=>Array.isArray(e)&&typeof e[0]==='string'&&typeof e[1]==='number').slice(-6).map(e=>[e[0].replace(/[<>&]/g,''),e[1]]);}}catch(_){}
 const keep=()=>{if(!started)return;const o={ledger:(P.ledger||[]).slice(-6)};for(const k in nums)o[k]=Math.round((P[k]||0)*100)/100;const s=JSON.stringify(o);if(s!==was){was=s;try{localStorage.setItem('lm-purse',s);}catch(_){}}};
 setInterval(keep,3000);addEventListener('pagehide',keep);document.addEventListener('visibilitychange',()=>{if(document.hidden)keep();});}
