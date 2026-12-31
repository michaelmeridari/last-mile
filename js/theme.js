/* ---------- the song ----------
   Open Roads, which is Rose's. In the launcher it's on as soon as the app is; in the game it comes up when you've been on the pause screen for ten seconds, and goes when you do.
   The launcher uses this file as well, so it doesn't lean on anything of the game's. themeRun(on, vol): asked again and again, whether it ought to be playing and how loud. It comes up slowly, goes a bit quicker,
   and carries on from where it was */
const THEME_={src:'sounds/theme-open-roads.mp3',el:null,v:0,bad:0};
function themeRun(on,vol,dt){const T=THEME_;if(on&&vol>0&&!T.el){if(T.bad>2)return;const e=T.el=new Audio();e.preload='auto';e.loop=true;e.volume=0;e.onerror=()=>{T.bad++;T.el=null;T.v=0;};e.src=T.src;}
  const e=T.el;if(!e)return;const to=on?vol:0;T.v=to>T.v?Math.min(to,T.v+dt*vol/2.5):Math.max(to,T.v-dt/1.2*Math.max(.2,vol));e.volume=Math.max(0,Math.min(1,T.v*T.v));
  if(T.v>0&&on&&e.paused&&!T.ask){T.ask=true;e.play().catch(()=>{}).then(()=>setTimeout(()=>T.ask=false,800));}else if(T.v<=0&&!e.paused)e.pause();}
/* the game's half */
if(typeof setPause==='function'){let since=0,last=performance.now();setInterval(()=>{const now=performance.now(),dt=Math.min(.5,(now-last)/1000);last=now;
  if(!started||!paused)since=0;else if(!since)since=now;themeRun(!!since&&now-since>1e4&&!document.hidden&&!W.mute,VOL.master*VOL.music,dt);},100);}
