/* ---------- tuning the bike at the garage ----------
   Five things, each at level 0 (as it left the factory) to 5. bikeNums() turns the levels into the numbers the
   riding code in main.js uses, and tuneFacts() rides the same sums to say what a level is worth, so the panel
   never promises anything the bike doesn't do. With everything at 0 the numbers are the ones it always had. */
const TUNES=[
  {n:'Acceleration',w:'Pulls away harder',p:[110,190,300,460,690],k:['Open air filter','Sports exhaust','Lighter clutch','Hotter camshaft','Race engine']},
  {n:'Top speed',w:'Goes faster flat out',p:[110,190,300,460,690],k:['Flyscreen','Taller gearing','Bigger carburettors','Tall race screen','Big bore kit']},
  {n:'Braking',w:'Stops shorter',p:[90,160,260,400,600],k:['Twin front discs','Grippier pads','Bigger discs, red calipers','Braided hoses','Race brakes']},
  {n:'Handling',w:'Steadier at speed, in the wet and off road',p:[90,160,260,400,600],k:['Stiffer springs','Grippier tyres','Gold forks','Steering damper','Race suspension']},
  {n:'Turning',w:'Turns quicker and tighter',p:[90,160,260,400,600],k:['Braced handlebars','Bar end weights','Lighter wheels','Sharper steering','Race geometry']}];
const tuneClean=a=>TUNES.map((_,i)=>{const v=Array.isArray(a)?+a[i]:0;return v>0?Math.min(5,Math.floor(v)):0;});
const DRAG0=.35,DRAG2=.0012;   /* rolling and wind, as in main.js */
/* where 15 of pull against the wind levels out: the standard bike flat out, in m/s */
const STOCKTOP=(()=>{const b=15/58,c=15-DRAG0;return(-b+Math.sqrt(b*b+4*DRAG2*c))/(2*DRAG2);})();
function bikeNums(l,k){const B=bikeN(k),[a,s,b,h,u]=l,pow=15*[1,1.045,1.09,1.14,1.19,1.25][a]*B.pow,top=STOCKTOP*[1,1.016,1.032,1.048,1.064,1.08][s]*B.top,H=h/5,U=u/5;
  return{pow,top,
    vm:a||s||B!==FL0?top/(1-(DRAG0+DRAG2*top*top)/pow):58,             /* more pull alone doesn't raise the top speed */
    brake:20*[1,1.045,1.09,1.14,1.19,1.25][b]*B.brake,
    wet:(.33-.13*H)/B.hold,wetB:(.25-.09*H)/B.hold,off:(13+5*H)*Math.min(1,.4+.6*B.pow),mud:(.6-.15*H)/B.hold,      /* lost in the rain, turning and braking; off the road */
    fade:(.43-.05*H)/B.hold,settle:(1+.4*H)*(1+.2*U),                    /* turning lost at speed; how soon it's straight again */
    turn:.17*U,quick:(1+.35*U)*B.quick,nim:B.nim,gears:B.gears,lean:B.lean,care:B.care,climb:B.climb,snow:B.snow,cosy:B.cosy,use:B.use*15/B.tank,litre:B.tank/15,
    gear:Math.max(10,top*1.08/B.gears),rev:58*top/STOCKTOP,limTop:Math.max(B!==FL0?100:200,Math.ceil(top*.36)*10+10)};}
let TUNELV=tuneClean(FLT.on?FLT.b[FLT.on]&&FLT.b[FLT.on].t:(()=>{try{return JSON.parse(localStorage.getItem('lm-tune')||'null');}catch(_){return null;}})()),BT=bikeNums(TUNELV);
const tuned=()=>TUNELV.some(v=>v>0);
function setTune(l){TUNELV=tuneClean(l);BT=bikeNums(TUNELV);if(P.limiter>=BT.limTop)P.limiter=0;if(FLT.on){saveBikes();return;}try{localStorage.setItem('lm-tune',JSON.stringify(TUNELV));}catch(_){}}
/* how fast it can swing round, radians a second before grip; extra turning fades at speed so it stays easy to hold */
const tuneTurn=(v,n)=>{const q=Math.min(v/55,1);return(.95-n.fade*q)*(1+n.turn*(1-.75*q))*n.nim;};
/* how quickly the bars follow your hands: tipping in, or coming back up */
const tuneSteer=(st,cur)=>st&&st*cur>=0?BT.quick:BT.settle;

/* ---- what a set of levels is worth, ridden on a flat dry road ---- */
function tuneFacts(l,k){const n=bikeNums(l,k),D=1/60,pull=v=>n.pow*Math.max(0,1-v/n.vm)-DRAG0-v*v*DRAG2,V=100/3.6;let v=0,t=0,d=0;
  while(v<V&&t<20){v+=pull(v)*D;t+=D;}
  v=V;while(v>0){v=Math.max(0,v-(n.brake+DRAG0+v*v*DRAG2)*D);d+=v*D;}
  let g=0;for(let i=0;i<900;i++)g=Math.max(0,g+(n.pow*Math.max(0,1-g/n.off)-DRAG0-g*g*DRAG2-g*n.mud)*D);
  return{t100:t,top:n.top*3.6,stop:d,bend:V/(tuneTurn(V,n)*(1-n.wet)),grass:g*3.6,circle:2*(30/3.6)/tuneTurn(30/3.6,n)};}
const TUNESAY=[(a,b,w)=>`0 to ${uSpd(100)} in ${a.t100.toFixed(1)} s, ${w} ${b.t100.toFixed(1)} s`,(a,b,w)=>`${uSpd(a.top)} ${uName()} flat out, ${w} ${uSpd(b.top)}`,(a,b,w)=>`${uSpd(100)} to nothing in ${a.stop.toFixed(1)} m, ${w} ${b.stop.toFixed(1)} m`,
  (a,b,w)=>`Wet bend at ${uSpd(100)}: ${Math.round(a.bend)} m, ${w} ${Math.round(b.bend)}. Grass: ${uSpd(a.grass)} ${uName()}, ${w} ${uSpd(b.grass)}`,(a,b,w)=>`Turns round in ${a.circle.toFixed(1)} m at ${uSpd(30)} ${uName()}, ${w} ${b.circle.toFixed(1)} m`];
const tunePips=n=>'<span class="pips" role="img" aria-label="Level '+n+' of 5">'+[0,1,2,3,4].map(i=>'<i'+(i<n?' class="on"':'')+'></i>').join('')+'</span>';

/* ---- the panel ---- */
{const s=document.createElement('style');s.textContent=`.pips{display:inline-flex;gap:3px;vertical-align:middle}.pips i{width:22px;height:9px;border-radius:3px;background:rgba(255,255,255,.16)}.pips i.on{background:#ffb347}#phone .pips i{width:15px;height:7px}
.tn{display:grid;grid-template-columns:22px 1fr auto;gap:10px;align-items:center;padding:7px 12px;border-radius:12px;background:rgba(255,255,255,.06);margin-top:6px}.tn .k{font:italic 900 20px Rubik,sans-serif;color:var(--acc);text-align:center}
.tn .t{display:flex;align-items:center;gap:10px;font-weight:700}.tn .t span:first-child{min-width:102px}.tn .s{font-size:13px;line-height:1.35;opacity:.85;margin-top:2px}.tn .s b{font-weight:700}
.tn .go{display:flex;gap:6px}.tn button{border:0;border-radius:9px;min-height:40px;font:800 15px Rubik,sans-serif;cursor:pointer;color:#fff;background:rgba(255,255,255,.14)}.tn .fit{min-width:96px;background:var(--acc);color:#1b1230}.tn .less{width:34px;font-size:19px;padding:0}.tn button:disabled{background:rgba(255,255,255,.08);color:#a9a4c6;cursor:default}.tn button:focus-visible{outline:2px solid #fff;outline-offset:1px}
.tnh{display:flex;justify-content:space-between;gap:12px;font-size:14px;margin-top:-6px}.tnh b{color:var(--acc);white-space:nowrap}@media(max-height:620px){.tn{margin-top:4px;padding:4px 10px}.tn button{min-height:36px}.tnh{font-size:13px}#boardOv .card:has(.tn){padding:14px 22px}#boardOv .card:has(.tn) h2{margin-bottom:8px}#boardOv .card:has(.tn) .note{margin:6px 0 0}}`;document.head.appendChild(s);}
function tuneMenu(msg,focus){
  const TUNES=tuneKit();   /* drums have shoes, not pads: stable.js */
  const now=tuneFacts(TUNELV),std=tuneFacts([0,0,0,0,0]),mk=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined)e.textContent=s;return e;};
  const fit=(i,step)=>()=>{const l=TUNELV.slice(),T=TUNES[i],c=step>0?T.p[l[i]]:Math.round(T.p[l[i]-1]/2);if(step>0&&P.cash<c)return;l[i]+=step;P.cash-=step*c;ledger(step>0?T.k[l[i]-1]:T.k[l[i]]+' sold back',-step*c);setTune(l);sfx(step>0?'gear-up':'step-wood',.6);
    tuneMenu(step>0?T.k[l[i]-1]+' fitted.':T.k[l[i]]+' taken off, £'+c+' back.',[i,step]);};
  openMenu('Tune the bike',TUNES.map((T,i)=>{const n=TUNELV[i],c=T.p[n];return{label:T.n,off:n>4||P.cash<c,act:fit(i,1)};}));
  const J=$('jobs');J.innerHTML='';const H=mk('div','tnh');const say=mk('span','',msg||'Fitted while you wait. Selling a part back gets you half.');say.setAttribute('role','status');H.append(say,mk('b','','You have £'+Math.floor(P.cash).toLocaleString('en-GB')));J.append(H);
  TUNES.forEach((T,i)=>{const n=TUNELV[i],R=mk('div','tn'),m=mk('div'),t=mk('div','t'),s=mk('div','s'),go=mk('div','go');t.append(mk('span','',T.n));t.insertAdjacentHTML('beforeend',tunePips(n));
    if(n<5){const l=TUNELV.slice();l[i]++;s.append(mk('b','',T.k[n]+'. '),document.createTextNode(T.w+'.'),mk('br'),document.createTextNode(TUNESAY[i](tuneFacts(l),now,'now')));}
    else s.append(mk('b','',T.k[4]+'. '),document.createTextNode('As good as it gets.'),mk('br'),document.createTextNode(TUNESAY[i](now,std,'was')));
    m.append(t,s);
    if(n){const b=mk('button','less','−');b.type='button';b.title='Take off '+T.k[n-1].toLowerCase()+' for £'+Math.round(T.p[n-1]/2)+' back';b.setAttribute('aria-label',b.title);b.onclick=fit(i,-1);go.append(b);}
    const f=mk('button','fit',n>4?'Full':P.cash<T.p[n]?'£'+T.p[n]:'Fit £'+T.p[n]);f.type='button';f.disabled=n>4||P.cash<T.p[n];f.setAttribute('aria-label',n>4?T.n+' is at its best':(f.disabled?'Not enough cash: ':'Fit ')+T.k[n].toLowerCase()+', £'+T.p[n]);f.onclick=fit(i,1);go.append(f);
    R.append(mk('div','k',i+1),m,go);J.append(R);
    if(focus&&focus[0]===i){const b=focus[1]<0&&go.querySelector('.less')||(f.disabled?null:f);if(b)b.focus({preventScroll:true});}});
}
/* the phone's Bike app */
const tunePhone=()=>TUNES.map((T,i)=>'<div class="row" style="align-items:center"><span>'+T.n+'</span>'+tunePips(TUNELV[i])+'</div>').join('')+'<div class="dim" style="margin-top:5px">'+(tuned()?uSpd(BT.top*3.6)+' '+uName()+' flat out':'Standard. Any garage can tune it')+'</div>'+'<div class="row" style="align-items:center;margin-top:8px"><span>Speeds in</span><span class="un"><button type="button" data-unit="kmh" class="'+(UNIT.mph?'':'on')+'">km/h</button><button type="button" data-unit="mph" class="'+(UNIT.mph?'on':'')+'">mph</button></span></div>';

/* ---- Maud mentions it once, the first time you've been paid and could buy something ---- */
function tuneTip(){if(MSG.told.tune||MSG.step!==9||!P.done||P.job||P.cash<TUNES[2].p[0])return;told('tune');if(!tuned())tell('dispatch',['You can afford to treat that bike. Any garage will tune it, from £'+TUNES[2].p[0]+' a go.'],[['Where\'s the nearest garage?',()=>{const s=nearestGarage(),w=garageWay(s);MSG.way=w;tell('dispatch',[s.name+', '+(routeDist(w)/1000).toFixed(1)+' km. It\'s on your GPS.']);},'tune'],['Maybe later',null,'tune']]);}

/* ---- the club cars at the track are set by your best lap on a standard bike, so tuning really does help you win ---- */
try{if(!localStorage.getItem('lm-lap0')&&HIRE.best&&!tuned()&&!FLT.on)localStorage.setItem('lm-lap0',HIRE.best);HIRE.base=+localStorage.getItem('lm-lap0')||0;}catch(_){HIRE.base=0;}
function tuneLap(l){if(FLT.on||tuned()||HIRE.base&&l>=HIRE.base)return;HIRE.base=l;try{localStorage.setItem('lm-lap0',l);}catch(_){}}

/* ---- for your mate to see ---- */
const tuneState=()=>tuned()?TUNELV:null;
