/* ---------- Magpie's nose: looking for things, spelt more or less ----------
   ltRank(what you typed, docs) puts docs [{t title, b words, ...anything}] in order. It's shared by the search page, the handbook and Rummage.
     Words can be whole, the start of a word, joined up, split, plural, or a letter or two out. Near misses only count when nothing's spelt
     that way anywhere. The list that comes back has .words (what was really looked for) and .fixed ({typed: used}) when it had to guess
   ltSearch(s)      everything on every site: [title, address, words, whose site]
   LTFINDX          more places to look: push a function that gives back rows like that. A new site ought to have one */
const FNDSTOP=new Set('a an and are at be can do does for from how i in is it me my of on or s so some the there to what when where which who why with you your find get'.split(' '));
/* other words for the same thing */
const FNDSYN={gas:['petrol'],fuel:['petrol'],diesel:['petrol'],motorbike:['motorcycle','bike'],motorbikes:['motorcycle','bike'],scooter:['zefiro'],icecream:['gelato'],work:['job','shift'],jobs:['shift'],job:['shift'],hiring:['job'],wage:['pay'],wages:['pay'],money:['pay'],cash:['pay'],salary:['pay'],earn:['pay'],house:['home'],houses:['home'],apartment:['flat'],cops:['police'],cop:['police'],speeding:['police'],fine:['police'],fines:['police'],die:['faint'],died:['faint'],death:['faint'],dead:['faint'],respawn:['faint'],passout:['faint'],cold:['warmth'],freezing:['warmth'],freeze:['warmth'],doctor:['hospital'],nurse:['hospital'],multiplayer:['mate'],coop:['mate'],friend:['mate'],friends:['mate'],level:['reputation'],xp:['reputation'],rep:['reputation'],camera:['photos'],picture:['photo'],pictures:['photo'],passport:['visa'],borders:['border'],boat:['ferry','boats'],railway:['train'],rail:['train'],mobile:['phone'],cellphone:['phone'],flip:['winkle'],nokia:['winkle'],film:['fleapit'],films:['fleapit'],movie:['fleapit'],movies:['fleapit'],cinema:['fleapit'],zoo:['paws'],garage:['garages'],broken:['damaged','repair'],crash:['knocks'],crashed:['knocks'],fix:['repair'],mend:['repair'],loan:['bank'],borrow:['bank'],mortgage:['deposit'],barber:['hair'],dentist:['hospital'],map:['gps'],sleep:['bed'],nightclub:['gasket'],club:['gasket'],pub:['bar'],controls:['keys'],buttons:['keys'],keyboard:['keys'],encyclopedia:['encyclopaedia','rummage'],wiki:['rummage'],guide:['handbook'],manual:['handbook'],help:['handbook'],toilet:['tea']};
const fndW=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o').replace(/&/g,' and ').replace(/['’]/g,'').split(/[^a-z0-9£]+/).filter(Boolean);
/* how many slips of the finger from a to b: a letter missed, added, wrong, or two swapped. More than m and it stops counting */
function fndSlip(a,b,m){const n=a.length,k=b.length;if(Math.abs(n-k)>m)return m+1;let p2=null,p=Array.from({length:k+1},(_,i)=>i);for(let i=1;i<=n;i++){const c=[i];let lo=i;for(let j=1;j<=k;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(p2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);c[j]=v;if(v<lo)lo=v;}if(lo>m)return m+1;p2=p;p=c;}return p[k];}
const fndStem=w=>w.length>4?w.replace(/(?:ies)$/,'y').replace(/(?:ing|ed|es|s)$/,''):w.length>3?w.replace(/s$/,''):w;
/* how it sounds: orka and orca, vizza and visa */
const fndEar=w=>w.replace(/ph/g,'f').replace(/ck|q|k/g,'c').replace(/z/g,'s').replace(/y/g,'i').replace(/(.)\1+/g,'$1').replace(/s$/,'');
const _fndD=new WeakMap();
function fndDoc(d){let q=_fndD.get(d);if(!q){const t=fndW(d.t),b=fndW(d.b||''),W=new Map();b.forEach(w=>W.set(w,1));t.forEach(w=>W.set(w,4));for(let i=0;i+1<t.length;i++)if(!W.has(t[i]+t[i+1]))W.set(t[i]+t[i+1],4);_fndD.set(d,q={W,n:t.length,T:t.join(' ')});}return q;}
function ltRank(s,docs){const out=[];out.words=[];out.fixed={};let Q=fndW(s).slice(0,8);const real=Q.filter(w=>!FNDSTOP.has(w));if(real.length)Q=real;if(!Q.length)return out;const D=docs.map(fndDoc),V=new Set();for(const d of D)for(const w of d.W.keys())V.add(w);
  /* two words that ought to have been one: flea pit, side car */for(let i=0;i+1<Q.length;i++)if(V.has(Q[i]+Q[i+1])&&Q[i].length>2)Q.splice(i,2,Q[i]+Q[i+1]);
  /* each word typed: which real words it could be, and how good a match they are */
  const M=Q.map(q=>{const m=new Map(),st=fndStem(q),set=(w,v)=>{if(!(m.get(w)>=v))m.set(w,v);};for(const w of V){if(w===q)set(w,10);else if(fndStem(w)===st)set(w,9);else if(q.length>1&&w.startsWith(q))set(w,q.length>3?6:3);else if(q.length>3&&w.includes(q))set(w,3);}
    const plain=m.size;const E=fndEar(q),sy=FNDSYN[q]||!plain&&Object.keys(FNDSYN).filter(k=>fndEar(k)===E).flatMap(k=>FNDSYN[k])||[];for(const y of sy)for(const w of V)if(w===y||fndStem(w)===fndStem(y))set(w,plain?4:7);
    if(!([...m.values()].some(v=>v>=7))&&q.length>2&&!/^[£\d]/.test(q)){const had=m.size,mx=q.length<4?1:q.length<6?1:q.length<9?2:3;let lo=mx+1;const c=[];for(const w of V){if(w.length<3||m.has(w))continue;let d=fndEar(w)===E?.5:Math.min(fndSlip(q,w,mx),w.endsWith('s')?fndSlip(q,w.slice(0,-1),mx)+.2:99);if(d>mx&&w.length>q.length+1&&q.length>4)d=fndSlip(q,w.slice(0,q.length),1)+.5;if(d<=mx){c.push([w,d+(w[0]===q[0]?0:.6)]);lo=Math.min(lo,d+(w[0]===q[0]?0:.6));}}
      for(const[w,d]of c)if(d<=lo+.3)set(w,Math.max(1.5,6-d*1.4));if(m.size&&!had)out.fixed[q]=[...m].sort((a,b)=>b[1]-a[1]).slice(0,3).map(q=>q[0]);}
    return m;});
  out.words=[...new Set(M.flatMap((m,i)=>[...m].filter(([,v])=>v>=3||out.fixed[Q[i]]).sort((a,b)=>b[1]-a[1]).slice(0,40).map(q=>q[0])))];
  const N=M.length,whole=Q.join(' ');let R=[];docs.forEach((d,i)=>{const f=D[i];let v=0,k=0;for(const m of M){let b=0;for(const[w,x]of m){const a=f.W.get(w);if(a&&a*x>b)b=a*x;}if(b)k++;v+=b;}if(!k)return;if(f.T===whole)v+=60;else if(f.T.replace(/^(the|a) /,'').startsWith(whole))v+=22;v+=6/(f.n+1)+(d.up||0);R.push([d,v,k]);});
  /* everything you asked for, if there's anywhere with all of it; otherwise most of it */const best=Math.max(0,...R.map(r=>r[2]));R=R.filter(r=>r[2]===best||best===N&&N>2&&r[2]===N-1);R.sort((a,b)=>b[2]-a[2]||b[1]-a[1]);for(const r of R)out.push(r[0]);return out;}
/* a piece of the words round the first thing that matched */
function fndBit(b,W,n){b=String(b||'').replace(/\{space\}/g,'Space').replace(/\{(\w+|.)\}/g,(_,k)=>typeof keyLabel==='function'?keyLabel(k):k);n=n||170;if(b.length<=n)return b;let at=0;const re=fndRe(W);if(re){re.lastIndex=0;const m=re.exec(b);if(m)at=m.index;}let i=Math.max(0,at-60);if(i>0){i=b.indexOf(' ',i)+1;}let j=Math.min(b.length,i+n);if(j<b.length)j=b.lastIndexOf(' ',j);return(i?'... ':'')+b.slice(i,j)+(j<b.length?' ...':'');}
function fndRe(W){const L=(W||[]).filter(w=>w.length>1).sort((a,b)=>b.length-a.length).map(w=>w.replace(/[^a-z0-9£]/g,''));return L.length?new RegExp('\\b(?:'+L.join('|')+')','gi'):null;}
function fndMark(s,W){const f=document.createDocumentFragment(),re=fndRe(W);if(!re){f.append(s);return f;}let i=0,m;while((m=re.exec(s))){let e=m.index+m[0].length;while(e<s.length&&/[a-z]/i.test(s[e])&&e-m.index<24)e++;f.append(s.slice(i,m.index),ltEl('mark','',s.slice(m.index,e)));i=re.lastIndex=e;}f.append(s.slice(i));return f;}

/* ================= everything there is to find ================= */
const LTFINDX=[
 /* the sites themselves */()=>ltSites().map(([u,q])=>[q.title,u,(q.about||'')+' '+u,q.title,7]),
 ()=>ltBook().flatMap(c=>c.b.map(([h,t,r])=>[h,'handbook.last/'+c.id,t+(r?' '+r.map(q=>q.join(' ')).join('. '):'')+' ('+c.t+')',"The Courier's Handbook: "+c.t,3])),
 ()=>[...rmAll().values()].map(c=>[c.t,'rummage.last/'+c.id,c.w.filter(w=>w[0]!=='@').map(rmPlain).join(' ').replace('@radiolist',''),'Rummage',2]),
 ()=>Object.keys(RMTALK).filter(k=>rmGet(k)&&RMTALK[k].length).map(k=>['An argument about '+rmGet(k).t,'rummage.last/talk/'+k,RMTALK[k].map(q=>q[1]).join(' '),'Rummage']),
 ()=>hwList().map(o=>[o.t,'handswanted.last/'+o.id,o.what+' Pays '+o.pay+'. Ask '+(o.who||'inside')+'. '+o.x.do.join('. ')+' '+(o.x.tip||'')+' job',  'Hands Wanted',3]),
 ()=>Object.keys(HALLINFO).filter(k=>LANDS[k]).flatMap(k=>{const I=HALLINFO[k],u='visit'+k+'.last',S='Visit '+LANDS[k].name;return[[S,u,I.about.join(' '),S,2],['Getting to '+LANDS[k].name,u+'/how',(I.get||'')+' '+ltVisitOf(k).how.map(q=>q.join('. ')).join(' '),S],['Eating and sleeping in '+LANDS[k].name,u+'/stay',ltVisitOf(k).eat+' hotel bed café',S],...I.special.map(q=>[q.t,u+'/sights',q.w+'. '+q.s,S])];}),
 ()=>FLEET.map(b=>b.p?[b.mk+' '+b.n_,'wheels.last/'+b.id,b.d+' '+ltGBP(b.p)+', '+b.yr+'. Motorcycle','Wheels & Spanners']:null),
 ()=>[['Garages, tuning and clocks','wheels.last/garages',TUNES.map(t=>t.n+': '+t.k.join(', ')).join('. ')+'. Clocks: '+GAUGES.map(g=>g[0]||g.n).join(', '),'Wheels & Spanners']],
 ()=>Object.keys(SHOPFRONT).filter(k=>!SHOPFRONT[k].mine).map(k=>[SHOPFRONT[k].name,'highstreet.last/'+k,'Shop: '+SHOPFRONT[k].tabs.map(t=>(TABNAME[t]||t).toLowerCase()).join(', '),'The High Street',1]),
 ()=>[['Notepads and pencils','highstreet.last/paper',PENCILS.map(p=>p.n||p.name).join(', ')+'. Stationers: Blott & Nibley, Spitz, La Matita, The Fifth Treasure','The High Street'],['Games for your phone','highstreet.last/games',Object.values(GAMES).map(g=>g.name+'. '+g.desc).join(' '),'The High Street'],['Things for the home','highstreet.last/home',THGOODS.map(q=>q.n+'. '+q.s).join(' '),'The High Street']],
 ()=>HOMES.filter(h=>!yvHid(h)).map(h=>[h.name,'doorsteps.last/'+h.k,h.about+' '+h.where+', '+ltGBP(h.price)+'. Home for sale','Doorsteps']),
 ()=>Object.keys(STATION_SETS).flatMap(k=>STATION_SETS[k].map(q=>{const A=LTAIR[q.key]||[];return[q.name+' '+q.f.toFixed(1),'airwaves.last/'+q.key,q.tag+' '+(A[0]||'')+' '+(A[2]||[]).map(p=>p[1]+' '+p[2]).join('. ')+' radio','Airwaves'];})),
 ()=>ltTold().map(([d,h,t])=>[h,'messenger.last/new',t,'The Messenger, '+d]),
 ()=>LTADS.map(a=>[a[1],'nearlynew.last',a[0]+': '+a[2]+' '+a[3],'Nearly New']),
 ()=>Object.keys(LTCRUMB).map(k=>[k,'cupandsaucer.last',LTCRUMB[k][1]+' café review','Cup & Saucer']),
 ()=>LTLOFT.map((T,i)=>[T[0],'loft.last/'+i,T[1].map(q=>q[1]).join(' '),'The Loft']),
 ()=>SHOWN.filter(filmOut).map(f=>[f.title,'fleapit.last',(f.tag||'')+(f.part?' The serial at the cinema, a new part every Friday, every day at 15:30':f.long?' The long film at the cinema, every other evening at 20:00':' A film at the cinema'),'The Royal Fleapit']),
 ()=>ASGS.map(a=>[a.t,'slowroad.last',a.b+' Photograph wanted, '+ltGBP(a.p),'The Slow Road']),
 ()=>[["Derek's top five gates",'gates.last','The five bar, Moorgate lane. Aluminium one behind Hollin Services. White one at the stables, Larchwood. Kissing gate, Saltby. The gap by the old barn. Gate news, guestbook',"DEREK'S GATE PAGE!!"]]
];
let _fnd=null;
function fndAll(){if(_fnd&&performance.now()-_fnd.t<60000)return _fnd.D;const D=[],seen=new Set();for(const f of LTFINDX){let L=[];try{L=f();}catch(e){if(self.console)console.error('Magpie search',e);}for(const r of L){if(!r||seen.has(r[0]+r[1]))continue;seen.add(r[0]+r[1]);D.push({t:String(r[0]),u:r[1],b:String(r[2]||''),s:r[3],up:r[4]||0});}}_fnd={t:performance.now(),D};return D;}
function ltSearch(s){const R=ltRank(s,fndAll()),o=R.map(d=>[d.t,d.u,fndBit(d.b,R.words),d.s]);o.words=R.words;o.fixed=R.fixed;return o;}
/* the page of what was found */
const FNDTRY=['cheese','visa','gates','fainting','jobs','pandas','petrol'];
function ltFound(q,X){const s=q.trim(),L=ltSearch(s),fx=Object.keys(L.fixed),n=L.length,box=ltH('div','rs');let at=0;
  const more=()=>{b.remove();for(const r of L.slice(at,at+15))box.append(ltH('div','r',ltLk(fndMark(r[0],L.words),r[1]),ltH('small','',r[3]+' · '+r[1]),ltH('p','',fndMark(r[2],L.words))));at+=15;if(at<n)box.append(b);},b=ltBt('More',()=>more(),'lwg');
  if(n)more();return[ltH('p','n',n?n+(n===1?' shiny thing':' shiny things')+(fx.length?'. Nothing\'s spelt "'+fx.join(' ')+'", so this is for "'+fx.map(f=>L.fixed[f][0]).join(' ')+'"':''):'Nothing shiny. Try ',n?null:FNDTRY.map((t,i)=>[i?', ':'',ltLk(t,'start.last/find/'+t)]),n?null:'.'),box];}
if(!LU.fd){LU.fd=1;document.head.append(ltEl('style','','.lw-st .r mark,.lw-hb mark{background:#ffe08a;color:inherit;border-radius:2px}#lt .lw-st.res .lwg{margin-top:18px}.lw-st.res .r p{overflow-wrap:anywhere}#lt .lw-st.res .n a{color:#1d5a78}'));}
