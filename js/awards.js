/* ---------- achievements ----------
   ACH: [key, what it's called, what it takes, how many, how many so far]. Worked out from what the game remembers anyway, so everything you did before
   there were any counts as well; what nothing else kept is counted in js/deeds.js. Only ever add to the end of a group's list and never change a key.
     achTick()     looks every few seconds; a new one gets a note and a noise
     AW.pin        the ones you're keeping an eye on, three at most: on the phone's home screen, and a word when one moves on
     achOut()      yours for your mate, as letters (key AC), in the order of the keys sorted, so new ones can be added anywhere
   At AWGOLD of them there's a bear in it. */
const _lsC={};const lsRead=k=>{const s=localStorage.getItem(k),c=_lsC[k];if(c&&c[0]===s)return c[1];let v={};try{v=JSON.parse(s||'{}')||{};}catch(_){}_lsC[k]=[s,v];return v;};
const _bits=n=>{let c=0;for(n=n>>>0;n;n>>>=1)c+=n&1;return c;},_river=()=>lsRead('lm-river'),_pyr=()=>lsRead('lm-typys'),_medal=(t,g)=>t>0&&t<=g?1:0;
const awTowns=()=>{const S=new Set(PLACES.map(p=>p.name));return[...DEEDS.pl].filter(n=>S.has(n)).length;};
const ACHG=[
 ['The job',[
  ['d1','First drop','Deliver a parcel',1,()=>P.done||0],['d25','They know the knock','Deliver 25 parcels',25,()=>P.done||0],['d100','A hundred doors','Deliver 100 parcels',100,()=>P.done||0],['d500','It\'s all you','Deliver 500 parcels',500,()=>P.done||0],
  ['rep10','Well thought of','Get your reputation to 10',10,()=>P.rep||0],['rep50','Spoken of warmly','Get your reputation to 50',50,()=>P.rep||0],
  ['cash','Comfortable','Have £10,000 in the bank at once',10000,()=>Math.floor(P.cash)],
  ['sh1','A change of hat','Finish a shift at any other job',1,()=>Object.keys(SHF.best).length],['sh5','Jack of all trades','Finish a shift at 5 different jobs',5,()=>Object.keys(SHF.best).length],
  ['asg','As seen in The Slow Road','Take 5 photographs the magazine asked for',5,()=>Object.keys(ASG.done).length]]],
 ['The road',[
  ['km100','Run in','Ride 100 km',100,()=>HALLC.m/1000],['km1000','A thousand of them','Ride 1,000 km',1000,()=>HALLC.m/1000],
  ['land3','Abroad','Set foot in 3 countries',3,()=>DEEDS.ln.size],['land6','All of it','Set foot in all 6 countries',6,()=>DEEDS.ln.size],
  ['town10','Passing through','Visit 10 towns and villages',10,awTowns],['town20','Knows a short cut','Visit 20 towns and villages',20,awTowns],
  ['visa','Papers in order','Hold a visa for Norvale and one for Yunhai',2,()=>(visaOk()?1:0)+(yuVisaOk()?1:0)],
  ['fast','Eyes watering','Reach 190 km/h',190,()=>counted('fast')],['rain','Nice weather for ducks','Ride 50 km in the rain',50,()=>counted('rainkm')],['night','The late shift','Ride 50 km in the dark',50,()=>counted('nightkm')],
  ['storm','Should have stopped','Ride through 3 minutes of thunderstorm',180,()=>counted('storm')],['owl','Who\'s up?','Be out and about at three in the morning',1,()=>counted('owl')],['fumes','On fumes','Keep going with next to nothing in the tank',1,()=>counted('fumes')],
  ['train','Let the train take the strain','Go 20 km by train',20,()=>counted('train')],['ferry','Sea legs','Go 10 km by ferry',10,()=>counted('ferry')]]],
 ['Yours to keep',[
  ['bike3','One for best','Own 3 bikes',3,()=>FLT.own.length],['bike8','It\'s not a problem','Own 8 bikes',8,()=>FLT.own.length],['home1','Somewhere to hang a helmet','Buy a home',1,()=>HOWN.own.size],['home3','Which key is it','Own 3 homes',3,()=>HOWN.own.size],
  ['bear1','Company','Give a bear a lift',1,()=>BEAR.own.size],['bear5','The whole family','Find six bears',6,()=>[...BEAR.own].filter(k=>k!=='gold'&&k!=='great').length],['pho','Say cheese','Have 20 photographs in your album',20,()=>PHO.L.length]]],
 ['Animals',[
  ['pet5','Good with animals','Make friends with 5 of them',5,()=>Object.keys(FRIENDS).length],['pet20','They talk about you','Make friends with 20 of them',20,()=>Object.keys(FRIENDS).length],
  ['wild15','Eyes open','Spot 15 kinds of wild animal',15,()=>Object.keys(WBOOK).filter(k=>WBOOK[k]).length],['sav','The Kiroto plains','Fill that page of the wildlife book',twKinds('sav').length,()=>twSeenN('sav')],['jun','The jungle','Fill that page of the wildlife book too',twKinds('jun').length,()=>twSeenN('jun')],
  ['shear','Short back and sides','Finish shearing 3 times',3,()=>counted('shear')],['zoo','Eight stamps','Fill the stamp book at the zoo in Yunhai',8,()=>_bits(+lsRead('lm-yuzoo').st||0)]]],
 ['Good at things',[
  ['race','First past the post','Win a race at Wethercote Park',1,()=>counted('race')],['race5','They\'ve kept your parking space','Win 5 races at Wethercote Park',5,()=>counted('race')],['bet','A feeling about number four','Win a bet on the cars',1,()=>counted('bet')],
  ['kart','Low to the ground','Finish the karts at Festamar',1,()=>+localStorage.getItem('lm-kart')>0?1:0],['ski','Gold, downhill','Win gold in the slalom',1,()=>_medal(SKBEST.s,SK_MEDALS[0][1])],['sled','Mush','Finish a run with the dogs',1,()=>Object.keys(SLBEST.t).length?1:0],
  ['horse','Gold, on horseback','Win gold on the Hawthorn Ride',1,()=>_medal(HRBEST.t,HR_MEDALS[0][1])],['river','Falls to lake','Paddle the whole river in Tortanya',1,()=>+_river().runs||0],['stones','Fourteen stones','Find every painted stone on the river',14,()=>(_river().st||[]).length],
  ['pyr','Because it was there','Get through the pyramid at Quemataya',1,()=>+_pyr().done||0],['frogs','Twelve frogs','Find all the frogs at the pyramid',12,()=>_bits(+_pyr().fr||0)]]],
 ['Time off',[
  ['swim','In you go','Go for a swim',1,()=>counted('swim')],['dunk','Wet again','Fall out of a kayak 5 times',5,()=>+_river().cap||0],['cine','In the good seats','Watch 5 minutes at the cinema',300,()=>counted('cine')],['dance','Nobody\'s watching','Dance at the club',1,()=>counted('dance')],
  ['cop','Known to the police','Get pulled over',1,()=>POL.stops||0],['tow','He knows your name','Be fetched by the recovery truck 3 times',3,()=>counted('tow')]]],
 ['Talk',[
  ['tale1','All ears','Hear a bit of gossip',1,()=>counted('tale')],['tale25','You didn\'t hear it from me','Hear 25 bits of gossip',25,()=>counted('tale')],['lie1','It just slipped out','Start a rumour',1,()=>counted('lies')],
  ['lieback','That\'s not what I said','Hear your own rumour once it\'s grown',1,()=>counted('lieback')],['wild','I did WHAT?','Hear something about yourself that isn\'t true at all',1,()=>counted('wild')]]],
 ['Together',[
  ['m1','Two abreast','Go 10 km side by side with a mate',10,()=>counted('mate')],['m2','To the end of the road','Go 200 km side by side with a mate',200,()=>counted('mate')],['m3','Snap','Both have the same 20 achievements',20,()=>{let b=0;for(const n in AW.mates)b=Math.max(b,AWSORT.filter(k=>AW.got[k]&&AW.mates[n].has(k)).length);return b;}]]]];
const ACH=ACHG.flatMap(g=>g[1]),AWSORT=ACH.map(a=>a[0]).sort(),AWGOLD=45,AW={got:{},pin:[],mates:{},was:{},t:4,first:false};
try{const o=JSON.parse(localStorage.getItem('lm-awards')||'null');if(!o)AW.first=true;else{for(const a of ACH)if(o.got&&o.got[a[0]])AW.got[a[0]]=1;AW.pin=(o.pin||[]).filter(k=>ACH.some(a=>a[0]===k)&&!AW.got[k]).slice(0,3);for(const n of Object.keys(o.mates||{}).slice(0,6))if(cleanName(n)===n&&Array.isArray(o.mates[n]))AW.mates[n]=new Set(o.mates[n].filter(k=>AWSORT.includes(k)));}}catch(_){}
const achKeep=()=>{const M={};for(const n in AW.mates)M[n]=[...AW.mates[n]];try{localStorage.setItem('lm-awards',JSON.stringify({got:AW.got,pin:AW.pin,mates:M}));}catch(_){}},achN=()=>Object.keys(AW.got).length,achOf=k=>ACH.find(a=>a[0]===k);
const achAt=a=>{try{const v=+a[4]();return isFinite(v)?clamp(v,0,a[3]):0;}catch(_){return 0;}},achNum=v=>v>=100?Math.floor(v).toLocaleString('en-GB'):String(Math.floor(v*10)/10);
const achSay=a=>a[3]===1?'':achNum(achAt(a))+' of '+a[3].toLocaleString('en-GB');
function achTick(dt,live){if(!live||(AW.t-=dt)>0)return;AW.t=3;const L=[];for(const a of ACH){if(AW.got[a[0]])continue;const v=achAt(a);if(v>=a[3]){AW.got[a[0]]=1;AW.pin=AW.pin.filter(k=>k!==a[0]);L.push(a);}else if(AW.pin.includes(a[0])){const s=Math.floor(v/Math.max(1,a[3]/10)),w=AW.was[a[0]];AW.was[a[0]]=s;if(w!==undefined&&s>w)note('Achievements',a[1]+': '+achSay(a));}}
  if(!L.length){if(AW.first){AW.first=false;achKeep();}return;}achKeep();achDraw();
  if(AW.first||L.length>3){AW.first=false;note('Achievements','You\'d already done '+L.length+' of them. They\'re on your phone, in Me');}
  else for(const a of L){note('Achievements',a[1]+'. '+a[2]+'. That\'s '+achN()+' of '+ACH.length);/* a small ting, as if somebody had touched a glass */wkTick(2093,1.1,.10,'sine');wkTick(4186,.6,.025,'sine');}
  if(achN()>=AWGOLD&&bearGive('gold')){toast('A golden bear!','For '+AWGOLD+' achievements. He\'s on your tank, and he\'d like everybody to know');HINT.t=7;}}
{const f=deedTick;deedTick=function(dt,live){f(dt,live);achTick(dt,live);};}
/* ---- between the two of you: six to a letter ---- */
const AWABC='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';
function achOut(){let s='';for(let i=0;i<AWSORT.length;i+=6){let v=0;for(let j=0;j<6;j++)if(AW.got[AWSORT[i+j]])v|=1<<j;s+=AWABC[v];}return s;}
function achHeard(s,n){if(typeof s!=='string'||s.length!==Math.ceil(AWSORT.length/6)||!n||n==='Rider'||AW.was['@'+n]===s)return;AW.was['@'+n]=s;const S=new Set();AWSORT.forEach((k,i)=>{const v=AWABC.indexOf(s[i/6|0]);if(v>0&&v>>(i%6)&1)S.add(k);});AW.mates[n]=S;const N=Object.keys(AW.mates);if(N.length>6)delete AW.mates[N.find(q=>q!==n)];achKeep();}

/* ---- on the phone and the laptop ---- */
function achList(el){const H=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined)e.textContent=s;return e;},card=h=>{const c=H('div','c');if(h)c.append(H('div','h',h));el.append(c);return c;},bar=(v,col)=>{const m=H('div','m'),i=H('i');m.style.cssText='height:6px;border-radius:4px;background:rgba(128,120,150,.35);overflow:hidden;margin:5px 0 2px';i.style.cssText='display:block;height:100%;width:'+clamp(v*100,0,100)+'%;background:'+col;m.append(i);return m;};
  const M=Object.keys(AW.mates),n=achN(),c=card('ACHIEVEMENTS');{const r=H('div','row');r.append(H('b','',n+' of '+ACH.length),H('span','dim',n>=AWGOLD?'The golden bear\'s yours':(AWGOLD-n)+' to go for the golden bear'));c.append(r,bar(n/ACH.length,'#ffb347'));for(const m of M){const q=H('div','row');q.style.marginTop='6px';q.append(H('span','',m),H('b','',AW.mates[m].size+' of '+ACH.length));c.append(q);}}
  const row=(c,a,pin)=>{const got=AW.got[a[0]],d=H('div'),r=H('div','row');d.style.cssText='margin:0 0 12px';const nm=H('b','',(got?'✓ ':'')+a[1]);if(got)nm.style.color='#e0a030';r.append(nm,H('span','dim',got?'Done':achSay(a)));d.append(r,H('div','dim',a[2]));if(!got&&a[3]>1)d.append(bar(achAt(a)/a[3],'#7cc28a'));const w=M.filter(m=>AW.mates[m].has(a[0]));if(w.length)d.append(H('div','dim',w.join(' and ')+(w.length>1?' have':' has')+' this one'));
    if(!got){const on=AW.pin.includes(a[0]),b=H('button','tog wide'+(on?' call':''),on?'Stop tracking':AW.pin.length>2?'Tracking three already':'Track this');b.type='button';b.disabled=!on&&AW.pin.length>2;if(b.disabled)b.style.opacity=.45;b.style.marginTop='5px';b.onclick=e=>{e.stopPropagation();AW.pin=on?AW.pin.filter(k=>k!==a[0]):[...AW.pin,a[0]];delete AW.was[a[0]];achKeep();achDraw();};d.append(b);}c.append(d);};
  if(AW.pin.length){const c=card('TRACKING');for(const k of AW.pin)row(c,achOf(k));}
  for(const[g,L]of ACHG){const c=card(g.toUpperCase()+' · '+L.filter(a=>AW.got[a[0]]).length+' OF '+L.length);for(const a of[...L].sort((a,b)=>(AW.got[a[0]]||0)-(AW.got[b[0]]||0)))if(!AW.pin.includes(a[0]))row(c,a);}}
function achPhone(){const e=$('phK'),t=e.scrollTop;e.innerHTML=BACK;achList(e);e.scrollTop=t;}
function achDraw(){if(phoneOpen&&phApp==='ach')achPhone();for(const w of LT.wins||[])if(w.id==='ach'&&w.pg){const t=w.pg.scrollTop;w.pg.textContent='';achList(w.pg);w.pg.scrollTop=t;}}
/* a line each on the home screen */
const achHome=()=>AW.pin.map(k=>{const a=achOf(k);return`<div class="row" style="margin-top:4px"><span class="dim">${a[1]}</span><span class="dim">${achSay(a)||'Not yet'}</span></div>`;}).join('');
APPS.push({id:'ach',name:'Achieved',icon:ICON('#b8862c','<circle cx="12" cy="9" r="5.500"/><path d="M8.500 13.500L7 21l5-2.800L17 21l-1.500-7.500M12 6.500v2.500l1.800 1.200"/>')});
{const f=openApp;openApp=function(id,...a){f(id,...a);if(id==='ach'&&!LT.on){$('phC').hidden=true;$('phK').hidden=false;achPhone();$('phK').scrollTop=0;}};}
LTA.ach={name:'Achievements',icon:APPS[APPS.length-1].icon,w:560,h:560,make(w){const td=LTA.todo.make;if(!LU.td)td({b:document.createElement('div')});w.pg=ltEl('div','td ltsc');w.b.append(w.pg);achList(w.pg);}};
