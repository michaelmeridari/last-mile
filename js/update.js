/* ---------- is there a newer one? ----------
   index.html says which build it is (window.BUILD), and version.json which is the latest; the script that ships the game writes both. Asked on the way in, when you come back to the tab, and every four minutes.
   On the front page the Ride button becomes Update. While you're riding it's a line on your phone and a button on the pause screen, and nothing happens until you press it. The Claude copy has no version.json, so there it's never heard of */
const UPD={now:window.BUILD||'',v:'',busy:false,told:false,t:0};
async function updLook(){if(!UPD.now||UPD.v||UPD.busy)return;UPD.t=Date.now();try{const r=await fetch('version.json',{cache:'no-store'});if(!r.ok)return;const v=(await r.json()).v;if(typeof v!=='string'||!/^[\w-]{4,40}$/.test(v)||v===UPD.now)return;
    /* it's already been tried, and this is what came: let them ride */if(sessionStorage.getItem('lm-upd')===v)return;UPD.v=v;updShow();}catch(_){}}
function updShow(){if(!started){const b=$('go'),p=document.createElement('p');b.textContent='Update';b.disabled=false;p.id='updP';p.style.cssText='margin:8px 0 0;font-size:14px;opacity:.85';p.textContent='There\'s a newer version. It only takes a moment.';b.after(p);}
  else if(!UPD.told){UPD.told=true;note('Last Mile','There\'s a newer version of the game. Press Escape and then Update when you\'ve a minute. You\'ll be back where you were');}
  $('updB').hidden=false;}
/* what pressing Ctrl, Shift and R does, without the finger exercise: ask after every file, then start again */
async function updGo(b){if(UPD.busy)return;UPD.busy=true;b.disabled=true;/* the desktop app keeps the game itself: its launcher fetches the new one and comes straight back in */if(window.LMAPP&&navigator.serviceWorker){try{sessionStorage.removeItem('lm-play');sessionStorage.setItem('lm-go','1');}catch(_){}location.href='launcher.html';return;}const L=[...new Set([location.pathname,...[...document.scripts].map(s=>s.src).filter(s=>s&&new URL(s).origin===location.origin),...Object.values(LANDS).flatMap(l=>l.files||[])])];let i=0,n=0;const one=async()=>{while(i<L.length){const u=L[i++];try{await(await fetch(u,{cache:'no-cache'})).arrayBuffer();}catch(_){}b.textContent='Updating '+Math.round(++n/L.length*100)+'%';}};
  await Promise.race([Promise.all(Array.from({length:8},one)),new Promise(r=>setTimeout(r,45e3))]);try{sessionStorage.setItem('lm-upd',UPD.v);}catch(_){}location.reload();}
addEventListener('click',e=>{if(!UPD.v||started||!e.target.closest||!e.target.closest('#go'))return;e.stopImmediatePropagation();e.preventDefault();updGo($('go'));},true);
$('updB').onclick=()=>updGo($('updB'));
addEventListener('load',()=>updLook());setInterval(()=>{if(!document.hidden)updLook();},24e4);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-UPD.t>2e4)updLook();});
