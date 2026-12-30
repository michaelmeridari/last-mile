/* ---------- km/h or mph: a switch in the pause menu and the phone's Bike app. The game itself thinks in km/h; this is only what you're shown ---------- */
const UNIT={mph:false};try{UNIT.mph=localStorage.getItem('lm-mph')==='1';}catch(_){}
const uF=()=>UNIT.mph?.621371:1,uName=()=>UNIT.mph?'mph':'km/h',uSpd=k=>Math.round(k*uF());
/* limits come out as the round numbers you'd see on a sign */
const uLim=k=>UNIT.mph?({10:5,15:10,20:10,30:20,40:25,50:30,60:40,70:45,80:50,90:55,100:60,110:70}[k]||Math.round(k*.0621371)*10):k;
/* what you may do on a road drawn up for k: town streets 60, main roads through towns 100, the 90s 180, and as fast as you like on
   everything else (0). The roads keep their old numbers, because the traffic still drives by those */
const limOf=k=>k<=30?60:k===50?100:k===90?180:0,overLim=(kmh,lim)=>lim>0&&kmh>lim+8;
/* the wheel moves the limiter 10 km/h or 5 mph at a time */
function limStep(d){const f=uF(),s=UNIT.mph?5:10,lo=UNIT.mph?20:30,v=P.v*3.6*f,c=P.limiter*f,n=c?Math.round((c+d*s)/s)*s:(d>0?Math.ceil(v/s-1e-6):Math.floor(v/s))*s;P.limiter=Math.max(lo,n)/f;if(d>0&&P.limiter>=BT.limTop)P.limiter=0;}
function setUnits(m){UNIT.mph=!!m;try{localStorage.setItem('lm-mph',m?'1':'0');}catch(_){}showUnits();if(typeof GAUGE!=='undefined'&&GAUGE.q)dashTimer=0;}
function showUnits(){for(const b of document.querySelectorAll('[data-unit]')){const on=(b.dataset.unit==='mph')===UNIT.mph;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);}const s=document.querySelector('#spd small');if(s)s.textContent=uName().toUpperCase();}
/* on the press, because the phone's page is drawn again four times a second */
for(const n of['pointerdown','click'])document.addEventListener(n,e=>{const b=e.target.closest&&e.target.closest('[data-unit]');if(!b||n==='click'&&e.detail)return;e.stopPropagation();setUnits(b.dataset.unit==='mph');},true);
showUnits();
/* ---- how much the view moves about: walking, engine, rough ground, horses, skis, sleds, knocks. 1 as built, 0 perfectly steady; each player's own */
const VIEWK={k:1};try{const v=localStorage.getItem('lm-bob');if(v!==null&&v!==''&&isFinite(+v))VIEWK.k=Math.min(1,Math.max(0,+v));}catch(_){}
/* if your computer's been told you'd rather things kept still, the view does too, till you say otherwise in the settings */
try{if(localStorage.getItem('lm-bob')===null&&matchMedia('(prefers-reduced-motion:reduce)').matches)VIEWK.k=0;}catch(_){}
{const i=document.querySelector('#vBob'),n=document.querySelector('#vBobN');if(i&&n){const show=()=>n.textContent=i.value==='0'?'Off':i.value+'%';i.value=Math.round(VIEWK.k*100);show();
  i.addEventListener('input',()=>{VIEWK.k=i.value/100;show();try{localStorage.setItem('lm-bob',VIEWK.k);}catch(_){}});}}
