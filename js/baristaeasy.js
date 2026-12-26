/* ================= the café, without the exam =================
   js/barista.js is the whole craft: weigh it, press it level, listen to the milk. It's a lovely thing to learn and a rotten way to be thrown in with a
   queue. So this is how it goes unless you ask for it the long way (the menu you get from Bev or Lotte): you still grind, pull, steam, pour and
   hand it over, but every step stops itself when it's right, an arrow shows what's next, and nothing goes in that isn't on the ticket.
   It only changes what your own hands do. Your mate can work the long way beside you: the cups are the same cups.
   baStep   what's next at a bench: {t: what to say, u,h,w: where the arrow goes, k: which thing it is}
   BAE.on   the easy way. Kept in lm-barhand */
const BAE={on:true};try{BAE.on=localStorage.getItem('lm-barhand')!=='1';}catch(_){}
const baSetEasy=v=>{BAE.on=v;try{v?localStorage.removeItem('lm-barhand'):localStorage.setItem('lm-barhand','1');}catch(_){}const W=SHF.work;if(W&&(W.id==='E'||W.id==='L'))leaveWork();};
const baOf=(K,c)=>c&&c.tk<90&&!(wkOn(K)&&wkOn(K).res.has(c.tk))?baTk(K,c.tk):null;
const baReady=h=>h&&!h.used&&h.d>=17&&h.p>.15&&h.lk>.7;
const baGoal=T=>T?T.hot?76:T.cool?48:64:64,baFroth=T=>{const f=T&&BA_DR[T.d].fo;return f?(f[0]+f[1])/2:.2;};
const baTeaWant=T=>T&&T.st?1.05:.62;
/* the picture somebody asked for, as the drops that make it */
const BA_PIC={heart:[[0,.10,.30],[0,.12,.30],[0,.14,.18],[0,.86,.02],[0,-.80,0]],leaf:(()=>{const L=[];for(let i=0;i<9;i++)L.push([(i%2?1:-1)*(.30-.026*i),-.46+i*.115,.135-.006*i]);L.push([0,.62,.10],[0,.90,.02],[0,-.86,0]);return L;})()};

/* everything this cup still wants, in the order you'd do it: [thing, what to say] */
function baWants(K,c,T){const D=BA_DR[T.d],o=[],x=c.x,S=wkOn(K),f=baFill(c);
  if(D.es&&c.es<4)o.push(['shot','This one wants a shot first']);
  if(D.te){if(!c.bag)o.push(['tea','A tea bag']);if(c.wa<30)o.push(['ket','Hot water']);if(c.mi<20)o.push(['m0','A splash of milk']);if(c.bag===1&&c.wa>=30&&c.mi>=20)o.push(['brew','Let it brew. It\'ll tell you']);}
  if(D.ch&&c.ch<20)o.push(['cho','Chocolate in the bottom']);
  if(D.w&&!D.te&&c.wa<30)o.push(['ket','Hot water']);
  if(D.pu&&c.pu<230)o.push(['pan','Punch, two ladles of it']);
  if(D.mi&&!D.te&&f<.90)o.push(['jug',T.oat?'Oat milk':'Milk']);
  for(const[k,t,s]of[['s','sug',T.x.s>1?'Sugar, '+T.x.s+' of them':'A sugar'],['v','van','Vanilla'],['w','cre','A hat of cream'],['m','mar','Marshmallows'],['c','coc','Chocolate on top'],['o','ora','A slice of orange'],['k','cin','A cinnamon stick'],['b','bis','A biscuit']]){const w=T.x[k]||0,h=x[k]||0;if(w&&h<(k==='w'?15:k==='c'?9:w))o.push([t,s]);}
  void S;return o;}
const BA_CUPN=v=>'a '+BA_VES[v].n;
function baStep(K,id){const S=wkOn(K);if(!S)return null;const L=BA_LAY[K.nv],at=k=>({k,u:L[k][0],w:L[k][1],h:k==='jug'?.17:k==='pan'?.24:k==='sug'||k==='tea'||k==='mar'||k==='bis'||k==='ora'?.15:.24}),mat={k:'mat',u:BA_MATU,w:BA_MATW,h:.19};
  if(id==='E'){const h=baHeld(K),T=baNext(K,null,true),G=g=>({k:'g'+g,u:BA_GU[g],w:.13,h:.36});
    if(h)return h.d>=17?{t:'Click the machine: In it goes',...G(baHandle(K,'2')&&!baHandle(K,'1')?'1':!baHandle(K,'2')&&baHandle(K,'1')?'2':'1')}:{t:'Hold it under the grinder till it stops',k:'gri',u:.56,w:.28,h:.50};
    for(const g of'12'){const H=baHandle(K,g),c=baAt(K,g);if(H&&!H.run&&baReady(H)&&c&&c.es<4)return{t:'Click: Start '+(T||baOf(K,c)?(baOf(K,c)||T).who+'\'s':'the')+' coffee',...G(g)};}
    for(const g of'12'){const c=baAt(K,g),H=baHandle(K,g);if(c&&c.es>4&&!(H&&H.run))return{t:'Click: Slide it along to the milk',...G(g)};}
    if(T){for(const g of'12'){const H=baHandle(K,g);if(baReady(H)&&!H.run&&!baAt(K,g))return{t:'Click: '+BA_CUPN(T.v)[0].toUpperCase()+BA_CUPN(T.v).slice(1)+' under it, for '+T.who,...G(g)};}
      for(const g of'12'){const H=baHandle(K,g);if(H&&!H.run)return{t:T.who+' wants '+(/^[AEIOU]/.test(BA_DR[T.d].n)?'an ':'a ')+BA_DR[T.d].n+'. Click: Take the handle out',...G(g)};}}
    const run='12'.split('').some(g=>{const H=baHandle(K,g);return H&&H.run;}),other=['m','a','b','c'].some(p=>baAt(K,p))||baNext(K);
    return{t:run?'It stops itself. A: Along to the milk meanwhile':other?'A: Along to the milk':openTickets().length?'Their order\'s being taken':'Nobody waiting. Breathe'};}
  const c=baAt(K,'m'),W=SHF.work,j=baObj(K,'jg'),mine=j&&j.pl==='h'&&j.hold===S.slot;
  if(!c){for(const q of'abc')if(baAt(K,q))return{t:'Click: Bring it over',k:'pass',u:BA_PASS[q][0],w:BA_PASS[q][1],h:.19};
    const N=openTickets().filter(T=>K.taken.has(T.i)&&!BA_DR[T.d].es&&![...K.objs.values()].some(o=>o.ves&&o.pl!=='x'&&o.tk===T.i))[0];if(N)return{t:N.who+' wants '+BA_DR[N.d].n+'. Click: Take '+BA_CUPN(N.v),k:'stk',u:.05,w:.79,h:BA_LEDGE+.26};
    const E=baNext(K,null,true);return{t:E?E.who+' wants '+(/^[AEIOU]/.test(BA_DR[E.d].n)?'an ':'a ')+BA_DR[E.d].n+'. D: Along to the machine':[...K.objs.values()].some(o=>o.ves&&BA_GU[o.pl]!==undefined)?'The coffee\'s on its way over':openTickets().length?'Their order\'s being taken':'Nobody waiting. Breathe'};}
  const T=baOf(K,c);if(!T)return{t:'Nobody\'s waiting for this one'};const w=baWants(K,c,T)[0];
  if(!w)return{t:'E: '+(T.k==='m'?'Take it to table '+(T.tb+1)+', '+T.who:'Hand it to '+T.who),done:1};const k=w[0];
  if(k==='shot')return{t:w[1]+'. D: Along to the machine'};if(k==='brew')return{t:w[1]};
  if(k==='jug'){if(!mine)return{t:'Click the jug: '+w[1],...at('jug')};if(j.T<baGoal(T)-2)return{t:'Hold it under the steam arm till it stops',k:'wand',u:BA_WAND[0]-.03,w:BA_WAND[1],h:.27};
    const f=baFill(c);return{t:f<.52?'Over the cup, and hold to pour':T.art?'Keep pouring. '+(T.art==='heart'?'A heart':'A leaf')+' is coming up':BA_DR[T.d].art?'Now draw something, if you like':'Keep pouring',...mat,h:.24};}
  const tl=k==='pan'?'lad':k;if(W&&W.tool===tl)return{t:/ket|cho|cre|coc|m0/.test(k)?'Over the cup, and hold':'Click the cup: '+w[1],...mat};
  return{t:'Click: '+w[1]+', for '+T.who,...at(k)};}

/* ---- the machine ---- */
{const f=baBenchE;baBenchE=function(K){f(K);const W=SHF.work,S=wkOn(K);if(!BAE.on||!W||W.id!=='E'||!S)return;const drag=W.drag;
  const empty=h=>{if(h.used||h.d>0&&h.d<17){wkSnd('coffee-knock',.6);}wkTouch(K,h,{pl:'h',hold:S.slot,lk:0,...(h.used||h.d<17?{d:0,p:0,tl:0,used:0}:{})});};
  const rest=()=>['h1','h2'].map(i=>baObj(K,i)).find(q=>q&&q.pl==='r');
  W.down=()=>{const z=baZoneE(W.cu,W.cw),h=baHeld(K);W.cup=null;
    if(h){if(z.g){if(h.d<17){if(h.d<1&&!baHandle(K,z.g)){wkTouch(K,h,{pl:z.g,hold:0,lk:1});return;}toast('It\'s empty','Under the grinder with it first, on the right');return;}
        const g=!baHandle(K,z.g)?z.g:['1','2'].find(g=>!baHandle(K,g));if(!g)return;wkTouch(K,h,{pl:g,hold:0,lk:1,p:.6,tl:0});wkSnd('coffee-tamp',.5);wkSnd('coffee-lock',.9);const c=baAt(K,g),T=!c&&baNext(K,null,true);if(T)cup(T,g);}return;}
    if(!z.g&&z.k!=='stk'){const r=rest()||['1','2'].map(g=>baHandle(K,g)).find(H=>H&&!H.run&&!baReady(H));if(r&&baNext(K,null,true))empty(r);return;}
    const T=baNext(K,null,true);if(z.k==='stk'){const g=['1','2'].find(g=>!baAt(K,g)&&!(baHandle(K,g)||{}).run);if(T&&g)cup(T,g);return;}
    const g=z.g,H=baHandle(K,g),c=baAt(K,g);
    if(H&&H.run){toast('It stops itself','See to the milk, if you like');return;}
    if(c&&c.es>4){slide(K,c);return;}
    if(!H){const r=rest();if(r)empty(r);return;}
    if(baReady(H)){if(c){baButton(K,g);return;}if(T)cup(T,g);else toast('Nobody wants a coffee just now');return;}
    empty(H);};
  const cup=(T,g)=>{const o=baNewCup(K,T.v,g);if(o)wkTouch(K,o,{tk:T.i});};
  W.drag=(dt,du,dw)=>{const h=baHeld(K);drag(dt,du,dw);if(h&&W.held&&h.d>0&&h.d<18&&W.grd){h.d=Math.min(18,h.d+dt*4);if(h.d>=18){h.d=18;h.p=.6;h.tl=0;W.held=false;W.grd=0;wkTick(880,.10,.12,'sine',1320);wkTouch(K,h);}}};
};}
function slide(K,c){const f=!baAt(K,'m')?'m':baFree(K,'abc')[0];if(!f){toast('Nowhere to put it','Hand one over first');return false;}wkTouch(K,c,{pl:f});wkSnd('cup-saucer',.6);return true;}

/* ---- the milk, and everything else ---- */
const BA_XT={sug:'s',van:'v',mar:'m',ora:'o',cin:'k',bis:'b'};
{const f=baBenchL;baBenchL=function(K){f(K);const W=SHF.work,S=wkOn(K);if(!BAE.on||!W||W.id!=='L'||!S)return;const down=W.down,drag=W.drag;
  const jug=()=>{const j=baObj(K,'jg'),c=baAt(K,'m'),T=baOf(K,c);if(!j||j.pl!=='r'){toast('Your mate has the jug');return false;}W.tool=null;const oat=T&&T.oat?1:0,need=c&&T?BA_VES[c.ves].cap-baFillMl(c):160;
    if(j.mi<need*.9||j.oat!==oat||j.T>baGoal(T)+4||j.T>12&&j.T<baGoal(T)-14)Object.assign(j,{mi:Math.min(300,need+24),oat,T:5,fo:0}),wkTone('milk',.05,900,.9);wkTouch(K,j,{pl:'h',hold:S.slot});wkTick(1300,.08,.05,'sine');return true;};
  const done=()=>{W.held=false;W.pour=0;W.tool=null;W.scoop=0;wkTick(880,.09,.10,'sine',1320);};
  W.done=done;
  W.down=()=>{const z=baZoneL(K,W.cu,W.cw),j=baObj(K,'jg'),mine=j&&j.pl==='h'&&j.hold===S.slot,c=baAt(K,'m'),T=baOf(K,c),w=T?baWants(K,c,T).map(q=>q[0]):[];W.last=null;W.ct=0;
    if(z.k==='stk'){if(c)return;const N=openTickets().find(T=>K.taken.has(T.i)&&!BA_DR[T.d].es&&![...K.objs.values()].some(o=>o.ves&&o.pl!=='x'&&o.tk===T.i));if(N){const o=baNewCup(K,N.v,'m');if(o)wkTouch(K,o,{tk:N.i});}else if(baNext(K,null,true))toast('The next one\'s a coffee','D: Along to the machine');return;}
    if((z.k==='jug'||z.k==='wand'||z.k==='m0'&&!w.includes('m0')||z.k==='m1')&&!mine){if(c&&T&&!w.includes('jug')){toast(w.length?'No milk in this one':'This one\'s finished',w.length?'':'E: Hand it over');W.held=false;return;}if(!jug()||z.k!=='wand')W.held=false;return;}
    if(z.k==='pan'&&c&&T){if(!w.includes('pan')){toast('There\'s no punch in this one');return;}W.tool='lad';W.scoop=1;sfx('bath-splash',.16);return;}
    if(z.k==='mat'){if(!c)return;if(W.tool==='lad'){W.scoop=1;const p0=c.pu;baDab(K,W,c);if(c.pu>p0){baMix(c,40,Math.min(76,c.T),S.t);c.pu+=40;wkTouch(K,c);}W.scoop=1;if(c.pu>=230)done();return;}
      if(BA_XT[W.tool]&&T){const k=BA_XT[W.tool],n=(T.x[k]||0)-(c.x[k]||0);for(let i=0;i<n;i++)baDab(K,W,c);done();return;}if(W.tool==='tea'){baDab(K,W,c);done();return;}return;}
    /* only what's on the ticket */
    if(BA_LAY[K.nv][z.k]&&c&&T&&!/^(jug|sink|pan|knob|mat|wand|m1)$/.test(z.k)&&!w.includes(z.k)){W.tool=null;const n={sug:'sugar',van:'vanilla',mar:'marshmallows',ora:'orange',cin:'cinnamon',bis:'biscuit',tea:'tea',cho:'chocolate',cre:'cream',coc:'chocolate on top',ket:'hot water',m0:'milk'}[z.k];toast('No'+(D_has(c,z.k)?' more ':' ')+(n||'more')+' in this one');return;}
    down();};
  const D_has=(c,k)=>BA_XT[k]?(c.x[BA_XT[k]]||0)>0:({cho:c.ch>4,cre:c.x.w>0,coc:c.x.c>0,ket:c.wa>20,tea:c.bag>0,m0:c.mi>5})[k];
  W.drag=(dt,du,dw)=>{const z=baZoneL(K,W.cu,W.cw),j=baObj(K,'jg'),mine=j&&j.pl==='h'&&j.hold===S.slot,c=baAt(K,'m'),T=baOf(K,c),D=T&&BA_DR[T.d],over=c&&Math.hypot(W.cu-BA_MATU,W.cw-BA_MATW)<BA_VES[c.ves].R*1.25+(W.pour?.03:.012);
    if(W.held&&mine&&z.k==='wand'){W.held=false;drag(dt,du,dw);W.held=true;W.stm=2;const g=baGoal(T),hot=smooth(25,72,j.T);if(j.T<g){j.T=Math.min(g,j.T+dt*11);j.fo=Math.max(j.fo,baFroth(T)*clamp((j.T-5)/(g-5),0,1));wkTone('steam',.075,lerp(4800,1300,hot),1.1);if(SFX['milk-steam'])wkHold('milk-steam',.5+.3*hot,lerp(1.15,.7,hot));if(Math.random()<dt*(2+9*hot)){const[x,y,Z]=W.at(BA_WAND[0],.17,BA_WAND[1]-.02);wkPuff(x+(Math.random()-.5)*.05,y,Z,{op:.05+.10*hot,s1:.20,vy:.22+.2*hot});}wkTouch(K,j);if(j.T>=g)done();}else W.held=false;return;}
    if(W.held&&mine&&over&&T){if(!D.mi||D.te){W.held=false;toast('No milk from the jug in this one');}else if(j.T<baGoal(T)-6){W.held=false;toast('It wants steaming first','Under the steam arm, on the right');}else if(D.es&&c.es<4){W.held=false;toast('The coffee goes in first');}else if(baFill(c)>=.955){done();wkTouch(K,j,{pl:'r',hold:0});return;}}
    if(W.tool==='coc'&&W.held&&over)W.ct+=dt*.42;
    drag(dt,du,dw);if(!c||!T||!W.held)return;
    /* they asked for a picture, so the milk knows the way */
    if(mine&&over&&T.art&&D.mi){const p=BA_PIC[T.art],n=Math.floor(clamp((baFill(c)-.54)/.36,0,1)*p.length);c.art=p.slice(0,n).map(q=>q.slice());}
    if(mine&&over&&baFill(c)>=.955){if(T.art){c.art=BA_PIC[T.art].map(q=>q.slice());wkTouch(K,c);}done();wkTouch(K,j,{pl:'r',hold:0});return;}
    const t=W.tool;if(!over||!t)return;if(t==='ket'&&baFill(c)>=(D.te?.80:.93)||t==='cho'&&c.ch>=22||t==='cre'&&(c.x.w||0)>=16||t==='coc'&&(c.x.c||0)>=10||t==='m0'&&D.te&&c.mi>=26)done();};
};}
{const f=baUseL;baUseL=function(K){const c=baAt(K,'m'),T=baOf(K,c);if(BAE.on&&c&&T&&baFill(c)>.10&&!c.sure){const w=baWants(K,c,T).filter(q=>q[0]!=='brew');if(w.length){c.sure=1;toast('It still wants something',w[0][1]+'. Or E again, and hope');return;}}f(K);};}
{const f=baHintE;baHintE=function(K,W){if(!BAE.on)return f(K,W);const s=baStep(K,'E');return s?s.t:'';};}
{const f=baHintL;baHintL=function(K,W){if(!BAE.on)return f(K,W);const s=baStep(K,'L');return s?s.t:'';};}

/* what looks after itself, and the arrow */
{const f=baMind;baMind=function(K,S,dt){f(K,S,dt);const W=SHF.work,mn=W&&W.sh===K.sh?W:null;let a=K.arrow;if(a)a.visible=false;if(!BAE.on)return;
  for(const id of['h1','h2']){const h=baObj(K,id);if(h&&h.run&&h.by===S.slot&&baFlow(h,S.t-h.run)>=36){const g=h.pl;baButton(K,g);const c=baAt(K,g);if(c){Object.assign(c,{sq:90,sw:0});slide(K,c);}wkTick(880,.12,.12,'sine',1320);}}
  if((K.eT=(K.eT||0)-dt)<0){K.eT=.4;
    for(const c of K.objs.values())if(c.ves&&c.bag===1&&c.wa>=30&&c.by===S.slot){const T=baOf(K,c),w=baTeaWant(T);if(baTea(c,S.t)>=w){wkTouch(K,c,{ts:w,bag:2});wkTick(880,.12,.12,'sine',1320);}}
    const p=baObj(K,'pn');if(K.nv&&p&&Math.abs(baPan(p,S.t)-72)>8&&iLead())wkTouch(K,p,{T:72,since:S.t,fl:1});
    if(mn&&mn.id==='L'&&!baAt(K,'m')&&!mn.held)for(const q of'abc'){const c=baAt(K,q);if(c){wkTouch(K,c,{pl:'m'});wkSnd('cup-saucer',.5);break;}}}
  const s=mn&&(mn.id==='E'||mn.id==='L')?baStep(K,mn.id):null;if(!s||s.u===undefined||mn.held&&mn.zm>.3)return;
  if(!a){const c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=96;g.beginPath();for(const[x,y]of[[34,8],[62,8],[62,44],[84,44],[48,88],[12,44],[34,44]])g.lineTo(x,y);g.closePath();g.lineJoin='round';g.lineWidth=9;g.strokeStyle='#2a1c10';g.stroke();g.fillStyle='#ffb52e';g.fill();a=K.arrow=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true}));a.scale.set(.062,.062,1);a.renderOrder=20;a.frustumCulled=false;K.inner.add(a);}
  baPut(K,a,mn.id,s.u,s.h+.010*Math.sin(S_t()*6),s.w);};}
