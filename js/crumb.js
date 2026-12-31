/* ---------- what it was doing when it stopped ----------
   If the game goes without saying goodbye (the graphics card's program falling over takes everything with it, message and all), this is what's left: every three seconds, and whenever a new sort of surface is
   got ready, a line about where you were and what was going on. Coming back in after that, it's kept, and the launcher shows it with a button to copy (CRUMB.key, launcher.html). It never leaves the computer by itself */
const CRUMB={key:'lm-crumb',old:'lm-crumbs',L:[],t:0,off:false};
{const get=k=>{try{return JSON.parse(localStorage.getItem(k)||'null');}catch(_){return null;}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(_){}};
 const was=get(CRUMB.key);if(was&&was.up>8&&Date.now()-was.at<6048e5){const L=(get(CRUMB.old)||[]).slice(0,4);L.unshift(was);put(CRUMB.old,L);}try{localStorage.removeItem(CRUMB.key);}catch(_){}
 const bye=()=>{CRUMB.off=true;try{localStorage.removeItem(CRUMB.key);}catch(_){}};
 addEventListener('pagehide',bye);addEventListener('keydown',e=>{if(e.key==='F4'&&e.altKey)bye();},true);
 const write=()=>{if(CRUMB.off||!started)return;const m=performance.memory,i=renderer.info,n=performance.now();put(CRUMB.key,{at:Date.now(),v:window.BUILD||'',up:Math.round(n/1000),q:GFX.q,px:renderer.domElement.width+'x'+renderer.domElement.height,card:GFXL.card||'',x:Math.round(bodyX()),y:Math.round(P.foot?FT.y||0:P.pos.y),z:Math.round(bodyZ()),
   in:HM.cur?String(HM.cur.k||HM.cur.b||'a house'):P.inside?'inside':'',foot:P.foot?1:0,h:Math.round(W.hour*10)/10,mb:m?Math.round(m.usedJSHeapSize/1e6):0,sh:i.programs?i.programs.length:0,g:i.memory.geometries,tx:i.memory.textures,tri:Math.round((GFXL.tri||0)/1000),ms:Math.round(CRUMB.ms||0),w:WARM.q.length,pd:WARM.pend.length,L:CRUMB.L.map(([k,t])=>k+' '+Math.round((n-t)/100)/10+'s'),lost:GFXL.on?1:0});};
 CRUMB.sh=p=>{const k=String(p.cacheKey||'').match(/fx[\w-]{0,34}|cbody\w?|folkdepth/);CRUMB.L.unshift([(k?k[0]:p.name||'?'),performance.now()]);if(CRUMB.L.length>7)CRUMB.L.length=7;write();};
 let l=0;beforeDraw.push(()=>{const n=performance.now(),d=n-l;l=n;if(d<5000)CRUMB.ms=Math.max(d,(CRUMB.ms||0)*.97);const L=renderer.info.programs,c=L?L.length:0;if(c>(CRUMB.n||0)&&started)for(let i=Math.max(CRUMB.n||0,c-7);i<c;i++)CRUMB.sh(L[i]);CRUMB.n=c;if(n-CRUMB.t>3000){CRUMB.t=n;write();}});}
