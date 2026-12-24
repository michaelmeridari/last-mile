/* ================= The Long Answer: Hanlo's noodle bar in Lanshu =================
   Fetched with the rest of Yunhai, after js/yutown.js (whose kit YUK and paint yuMat the outside is built with). The light half is js/yu/yunoodjob.js.
   In this file, in order: the food (what's in a bowl, how it's judged, what it looks like), the building, the work, deliveries, customers, the job.
   It runs on the same bones as the pizzerias (pizzeria.js) and borrows the café's helpers (wk..., barista.js).

   Two sorts of thing get made, both small objects `it` that either rider can change (whoever touched it last sends it, the higher version wins):
     noodles   sz ''. k: how many times they've been folded, so 2 to the k strands. ev how even, sn how many have snapped (both 0 to 1),
               ck seconds in the pot, wet how much water's on them. On a dough board (A B), in the pot (1 2 3), held up out of it (u v w),
               in their basket by the bowls (c d) or in your hands (h)
     a bowl    sz 's' or 'l'. sa the spoon of sauce, br which broth, lv how full (1 is the painted line), then the noodles that were tipped in
               (k ev sn ck wet; k -1 while there are none), ne how neat a nest, tp what's on top in the order it went on [kind,x,z].
               At the bowls (C D), on the shelf for the bike (F G H), in your hands (h), in front of whoever asked for it (t). box 1: tied up in a cloth
   Room: x right, z towards the street. The counter runs along the middle; you work behind it facing the customers, with the pot at your back. */
const ND_HX=6.5,ND_HZ=5.3,ND_IX=6.2,ND_IZ=5.0,ND_CH=3.3,ND_T=.93,ND_BX={A:-5.1,B:-3.32,C:-1.52,D:.20},ND_BZ=-1.35;
const ND_PX=-3.4,ND_PZ=-3.92,ND_PY=.84,ND_POT=[0,.50,.47],ND_SL={1:[-.25,.45],2:[0,.36],3:[.25,.45]},ND_UP={1:'u',2:'v',3:'w',u:'1',v:'2',w:'3'};
const ND_RACK={F:[.55,-4.75],G:[1.05,-4.75],H:[1.55,-4.75]},ND_TB=[[-4.3,2.55,-1],[-1.35,2.95,1],[4.80,.25,-1]],ND_STL=[1.28,.46,-.36,-1.18],ND_STZ=.36;
/* what's where at the bowls: u to your right, w away from you */
const ND_MAT=[0,.29],ND_TUBS=[['o',-.42,.665],['g',-.21,.665],['e',0,.665],['m',.21,.665],['f',.42,.665],['b',-.42,.845],['h',-.21,.845],['s',0,.845],['p',.21,.845],['c',.42,.845],['z',.63,.845]];
const ND_BOWLS={s:[-.555,.145],l:[-.60,.425]},ND_BASE={y:[-.345,.11],t:[-.345,.27],x:[-.345,.43]},ND_BRO={c:[.63,.14],r:[.63,.345],d:[.63,.55]},ND_REST=[.33,.12],ND_BIN=[.37,.45];
const ND_SZ={s:{n:'small',R:.098,r:.042,h:.070},l:{n:'large',R:.127,r:.054,h:.086}};
const ND_N={o:'spring onion',g:'greens',e:'soft egg',m:'mushrooms',f:'tofu',b:'sliced beef',h:'chicken',s:'bean sprouts',p:'pickles',c:'chilli oil',z:'sesame'},ND_SA={y:['light soy',[.20,.09,.04]],t:['sesame paste',[.80,.62,.38]],x:['chilli bean',[.50,.09,.04]]},ND_BR={c:['clear broth',[.80,.60,.27]],r:['red broth',[.66,.15,.045]],d:['dark broth',[.24,.135,.075]]};
const ND_THK={5:'thick',6:'medium',7:'thin'},ND_NEED=[99,80,70,60,44,27,19,13],ND_WANT={o:5,g:3,e:2,m:4,f:4,b:4,h:4,s:4,p:4,c:4,z:5};
const ndCap=a=>a[0].toUpperCase()+a.slice(1);
/* name, noodles, bowl, sauce, broth, on top */
const ND_EASY=[['The Plain Answer',6,'s','y','c','o'],['Warm Hands',5,'s','y','c','oe'],['The Short Walk',6,'s','t','c','g']],
 ND_MENU=[['The Quiet Man',7,'s','y','c','hg'],['Three Wet Porters',5,'l','y','d','mfo'],['The Slow Bell',6,'l','t','d','be'],['Argument at the Bridge',6,'l','x','r','bpc'],['The Ferryman\'s Excuse',7,'s','t','c','sf'],
  ['Nine O\'Clock Cloud',7,'s','y','c','ez'],['Second Cousin',5,'l','t','r','hs'],['The Cormorant\'s Day Off',6,'s','y','c','fgp'],['Loud Umbrella',5,'l','x','r','bgc'],['The Long Way Round',7,'l','y','d','mge']];

/* ---------- a portion, a bowl ---------- */
const ndNew=(id,tk,sz)=>({id,v:0,by:0,pl:'A',hold:0,tk,since:0,out:0,sz:sz||'',k:sz?-1:0,ev:.85,sn:0,ck:0,wet:0,sa:'',br:'',lv:0,ne:0,box:0,tp:[]});
const ND_RT=.14,ndp=v=>c1((v+ND_RT)/(2*ND_RT)*90),ndq=v=>Math.round((clamp(v,-ND_RT,ND_RT)+ND_RT)/(2*ND_RT)*90)/90*2*ND_RT-ND_RT;
const ndPack=it=>it.id+c2(it.v)+c1(it.by)+it.pl+c1(it.hold)+c1(it.tk)+c2(it.since*10)+c2(it.out*10)+(it.sz||'-')+c1(it.k+1)+c1(it.ev*90)+c1(it.sn*90)+c2(it.ck*10)+c1(it.wet*90)+(it.sa||'-')+(it.br||'-')+c1(it.lv*60)+c1(it.ne*90)+c1(it.box)+it.tp.map(p=>p[0]+ndp(p[1])+ndp(p[2])).join('');
function ndUnpack(s){if(s.length<26||!/^[a-z0-9]{3}$/.test(s.slice(0,3))||!/^[ABCDcdFGH123uvwhtx]$/.test(s[6]))return null;const it=ndNew(s.slice(0,3),d1(s,8),ND_SZ[s[13]]?s[13]:'');
  Object.assign(it,{v:d2(s,3),by:d1(s,5),pl:s[6],hold:d1(s,7),since:d2(s,9)/10,out:d2(s,11)/10,k:Math.min(7,d1(s,14)-1),ev:d1(s,15)/90,sn:d1(s,16)/90,ck:d2(s,17)/10,wet:d1(s,19)/90,sa:ND_SA[s[20]]?s[20]:'',br:ND_BR[s[21]]?s[21]:'',lv:d1(s,22)/60,ne:d1(s,23)/90,box:Math.min(1,d1(s,24))});if(!it.sz&&it.k<0)it.k=0;
  for(let i=25;i+2<s.length&&i<25+3*40;i+=3)if(ND_N[s[i]])it.tp.push([s[i],d1(s,i+1)/90*2*ND_RT-ND_RT,d1(s,i+2)/90*2*ND_RT-ND_RT]);return it;}
/* seconds in the water so far, and how far along that is: 1 is just right */
const ndCook=(it,t)=>it.ck+('123'.includes(it.pl)?Math.max(0,t-it.since):0),ndDone=(it,ck)=>(ck===undefined?it.ck:ck)/ND_NEED[clamp(it.k,0,7)];
const ndLook=p=>p<.25?'Raw':p<.60?'Softening':p<.85?'Nearly':p<1.32?'Just right':p<1.75?'Going soft':'Mush';
const ndHeat=(it,t)=>!it.out?100:Math.round(100*Math.exp(-(t-it.out)/(it.box?330:210)));
/* in the bowl: how high the soup is, how wide it is there, and how high the noodles stand at a spot */
const ndLv=it=>{const S=ND_SZ[it.sz];return .007+S.h*.68*Math.min(1.36,it.lv);},ndRad=(S,y)=>S.r*.80+(S.R*.955-S.r*.80)*Math.pow(clamp((y-.006)/(S.h-.006),0,1),.62);
const ndTopY=(it,x,z)=>{const S=ND_SZ[it.sz],y=ndLv(it);if(it.k<0)return y;const R=S.R*.80,d=Math.hypot(x,z)/R,top=Math.max(S.h*(.58+.20*it.ne),y+S.h*(.07+.21*it.ne));return Math.max(y,lerp(top,S.h*.42,Math.pow(clamp(d,0,1.1),2.8)));};

/* ---------- what they asked for ----------
   k c at the counter, m at a table, d to be delivered; n the dish; f folds wanted; sz bowl; sa sauce; br broth; t on top; no: what they can't stand; sp: a peculiar request */
const ND_FOLK=['The Broom Man','Old Wenna','Captain Oru','A porter, resting','Lisk the Elder','Lisk the Younger','Teacher Fenlo','The Clock Mender','Miss Sanna','Two Umbrellas','Grandmother Tey','The Gate Officer','Somebody\'s Uncle','Orrin from Taowan','The Bell Ringer','A lost Aldmoor man','Rusk the potter','The Cormorant Man','Dr Imbry','Nettle, aged nine'];
const ND_ODD=[
 {id:'mid',s:'One egg, exactly in the middle, looking up',ok:'"It is looking at me. Good. I hate to eat alone."',bad:'"It\'s looking at the door. Now I feel I should leave."'},
 {id:'dry',s:'Not much soup. I\'m wearing white',k:'cmd',ok:'"Not a drop on me. This shirt will see the evening."',bad:'"That\'s a lake. I shall have to lean back and hope."'},
 {id:'ring',s:'Spring onion round the edge, like a fence',ok:'"A fence. The noodles can\'t get out. Perfect."',bad:'"There\'s a gap in my fence. I\'ve lost sheep that way."'},
 {id:'one',s:'',ok:'"One. I counted it twice. One."',bad:'"I asked for one. I\'m a simple person with a simple number."'},
 {id:'loads',s:'More chilli oil than is sensible',ok:'"I can\'t feel my ears. Thank you."',bad:'"This is the sensible amount. I was very clear."'},
 {id:'apart',s:'',ok:'"They haven\'t met. Good. They have history."',bad:'"They\'re touching. There\'ll be words."'}];
function ndTicket(i,r){const pk=a=>a[Math.floor(r()*a.length)%a.length],easy=i<2,D=i===0?ND_EASY[0]:pk(easy?ND_EASY:ND_MENU),T={k:'cmcdmcdcmdcmdcmd'[i%16],n:D[0],f:D[1],sz:D[2],sa:D[3],br:D[4],t:D[5],no:'',who:pk(ND_FOLK),seed:r()},all=Object.keys(ND_N);
  if(i>2&&i%3===0){const o=pk(ND_ODD),X=all.filter(c=>!T.t.includes(c)&&!'cze'.includes(c));T.sp=o.id;T.odd=o.s;
    if(o.id==='mid'){T.t=T.t.replace('e','')+'e';T.one='e';}else if(o.id==='ring'){if(!T.t.includes('o'))T.t+='o';}else if(o.id==='loads'){if(!T.t.includes('c'))T.t+='c';}
    else if(o.id==='one'){const c=pk(['m','f','p','b'].filter(c=>!T.t.includes(c)));T.t+=c;T.one=c;T.odd='One '+{m:'mushroom',f:'cube of tofu',p:'strip of pickle',b:'slice of beef'}[c]+'. Exactly one';}
    else if(o.id==='apart'){const a=pk(X),b=pk(X.filter(c=>c!==a));T.t=a+b;T.half=a+b;T.odd=ndCap(ND_N[a])+' one side, '+ND_N[b]+' the other. They don\'t speak';}}
  else if(!easy){const q=r();if(q<.26)T.no=pk(all.filter(c=>!T.t.includes(c)));else if(q<.52&&T.t.length<3)T.t+=pk(all.filter(c=>!T.t.includes(c)));}
  T.wait=(i<2?300:i<5?265:235)+(T.k==='d'?90:0);if(T.k==='d')T.to=Math.floor(r()*997);if(T.k==='m')T.tb=['cmcdmcdcmdcmdcmd'.slice(0,i%16+1).replace(/[^m]/g,'').length-1][0]%ND_TB.length;return T;}
const ndWant=(T,c)=>c===T.one?1:T.sp==='loads'&&c==='c'?12:T.sp==='ring'&&c==='o'?7:Math.max(1,Math.round(ND_WANT[c]*(T.sz==='l'?1:.8)*(c==='e'?.9:1)));

/* ---- how it turned out: q out of 100, and what they say ---- */
const ND_SAY={
 raw:['"They\'re still thinking about being noodles."','"Crisp. I didn\'t know they could be crisp."','"I could pick a lock with this one."'],
 mush:['"I think this was noodles. I\'m sorry for its loss."','"No chewing required. My grandmother will be so pleased."','"The chopsticks went straight through. So did my hopes."'],
 thick:['"These are ropes. I\'ve moored a raft with less."','"I ordered {w}. These arrived with shoulders."'],
 thin:['"I ordered {w}. This is somebody\'s hair."','"Very fine. I keep losing them."'],
 none:['"It\'s a lovely soup. Were there going to be noodles?"'],
 even:['"One is thick, one is thin. It\'s like eating my family."','"Every noodle a surprise. I\'d hoped for fewer surprises."'],
 snap:['"They\'re all quite short. Did something happen?"'],
 size:['"The bowl\'s the wrong size. Or I am."'],
 base:['"There\'s something missing underneath. Like a joke with no beginning."'],
 wrongbase:['"That\'s not the sauce I know. We\'ll get acquainted."'],
 broth:['"I asked for {b}. This is another opinion."'],
 dry:['"Where\'s the rest of the soup? Has it gone ahead?"','"The tide\'s out."'],
 full:['"I daren\'t move. It\'s holding on by its edges."','"Very generous. My sleeve thanks you too."'],
 wet:['"A bit watery. Did it rain in here?"'],
 nest:['"It looks as if it fell in."'],
 missing:['"Very good. I keep looking for the {x}."','"There was to be {x}. I\'ve stirred. I\'ve asked."'],
 extra:['"There\'s {x} in here. I\'ll say nothing. I\'ve said it."'],
 no:['"I said no {x}. I said it quite slowly."','"{X}. Of all the things there are. {X}."'],
 where:['"Everything\'s on one side. I had to turn the bowl to find out I\'d ordered it."'],
 cold:['"Good. It would have been better while it was hot. So would I."','"It\'s had a long day. Lukewarm, but honest."'],
 late:['"Worth waiting for. I\'ve had time to be sure."'],
 ok:['"That does the job. It\'s a good job."','"Fine. I mean that as praise."','"I\'d come back. I live upstairs, but still."'],
 good:['"That\'s very good. I\'m going to stop talking now."','"My shoulders have come down. I didn\'t know they were up."','"Hanlo, whoever that is, keep them."'],
 top:['"I had a problem when I came in. I can\'t remember what it was."','"I\'d cross the river for that. In a poor boat."','"Nobody say anything for a minute."']};
function ndJudge(it,T,waited,heat){const L=[],add=(w,v,why,x)=>L.push([w,clamp(v,0,1),why,x]),p=ndDone(it),d=it.k-T.f,none=it.k<0;
  if(none)add(60,0,'none');else{add(14,d===0?1:Math.abs(d)===1?.42:0,d<0?'thick':'thin');add(8,(it.ev-.35)/.42,'even');add(4,1-(it.sn-.10)/.35,'snap');add(20,p<1?1-(.86-p)/.34:1-(p-1.34)/.55,p<1?'raw':'mush');add(4,1-(it.wet-.30)/.55,'wet');add(5,(it.ne-.10)/.55,'nest');}
  add(5,it.sz===T.sz?1:.1,'size');add(6,it.sa===T.sa?1:it.sa?.25:0,it.sa?'wrongbase':'base');add(12,it.br===T.br?1:it.br?.2:0,'broth');const lw=T.sp==='dry'?.5:1;add(8,it.lv<lw?1-(lw-.17-it.lv)/.42:1-(it.lv-lw-.13)/.24,it.lv<lw?'dry':'full');
  const cnt={};for(const q of it.tp)cnt[q[0]]=(cnt[q[0]]||0)+1;let sum=0,worst=2,wx='';for(const c of T.t){const w=ndWant(T,c),h=cnt[c]||0,v=c===T.one?(h?1:0):clamp(h/(w*.7),0,1)*(h>w*2.8?.85:1);sum+=v;if(v<worst){worst=v;wx=c;}}add(20,sum/T.t.length,'missing',wx);
  const ex=Object.keys(cnt).filter(c=>!T.t.includes(c)&&c!==T.no);add(5,1-ex.length*.45,'extra',ex[0]);if(T.no)add(14,cnt[T.no]?0:1,'no',T.no);
  if(it.tp.length>4&&!T.sp){let x=0,z=0;for(const q of it.tp){x+=q[1];z+=q[2];}add(4,1-(Math.hypot(x,z)/it.tp.length/ND_SZ[it.sz].R-.24)/.3,'where');}
  add(8,(heat-30)/34,'cold');add(5,1-(waited/T.wait-.62)/.5,'late');
  let q=0,w=0,bad=null;for(const[a,v,why,x]of L){q+=a*v;w+=a;const loss=a*(1-v);if(loss>1.9&&(!bad||loss>bad[0]))bad=[loss,why,x];}q=q/w*100;let odd=null;if(T.sp){odd=ndOddOk(it,T,cnt);q=q*.80+(odd?20:0);}
  if(none)q=Math.min(q,18);else if(p<.4)q=Math.min(q,30);else if(p>2.1)q=Math.min(q,40);if(!it.br)q=Math.min(q,35);
  q=Math.round(clamp(q,3,100));const S=ND_ODD.find(o=>o.id===T.sp),pk=a=>a[Math.floor((T.seed*997+q)%a.length)],why=T.sp&&(!odd||q>62)?0:q>=94&&!bad?'top':bad&&q<93?bad[1]:q>=94?'top':q>=80?'good':'ok',x=bad&&bad[2]?ND_N[bad[2]]:'';
  return{q,odd,why,say:why?pk(ND_SAY[why]).replace(/\{X\}/g,ndCap(x||'that')).replace(/\{x\}/g,x||'rest of it').replace(/\{w\}/g,ND_THK[T.f]).replace(/\{b\}/g,ND_BR[T.br][0]):odd?S.ok:S.bad};}
function ndOddOk(it,T,cnt){const R=ND_SZ[it.sz].R,P_=c=>it.tp.filter(p=>p[0]===c);if(T.sp==='mid'){const L=P_('e');return L.length===1&&Math.hypot(L[0][1],L[0][2])<R*.22;}if(T.sp==='dry')return it.lv>.2&&it.lv<.72;if(T.sp==='one')return cnt[T.one]===1;if(T.sp==='loads')return(cnt.c||0)>=9;
  if(T.sp==='ring'){const L=P_('o');if(L.length<5)return false;const A=L.map(p=>Math.atan2(p[2],p[1])).sort((a,b)=>a-b);let g=A[0]+6.2832-A[A.length-1];for(let i=1;i<A.length;i++)g=Math.max(g,A[i]-A[i-1]);return g<2.2&&L.filter(p=>Math.hypot(p[1],p[2])>R*.42).length>=L.length*.8;}
  if(T.sp==='apart'){const m=c=>{const L=P_(c);return L.length?[pzMean(L.map(p=>p[1])),pzMean(L.map(p=>p[2]))]:null;},a=m(T.half[0]),b=m(T.half[1]);if(!a||!b)return false;const d=[a[0]-b[0],a[1]-b[1]],l=Math.hypot(...d);if(l<R*.40)return false;const o=[(a[0]+b[0])/2,(a[1]+b[1])/2],s=p=>((p[1]-o[0])*d[0]+(p[2]-o[1])*d[1])/l;return P_(T.half[0]).filter(p=>s(p)<-.006).length+P_(T.half[1]).filter(p=>s(p)>.006).length<=1;}
  return true;}

/* ---------- what it looks like ----------
   Noodles are thin tubes that the graphics card bends: one shape for each number of strands, made once. uMode 0: pulled out between two hands,
   half length uH, hanging by uSag. uMode 1: in a heap, from a tangle (uNe 0) to a nest (1), of the size uS */
function ndTubes(S,sd,g){const P=[],B=[],Ta=[],Tb=[],A=[],I=[];let k=0;const dir=(L,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l];};
  S.forEach(([a,b],q)=>{const n=a.length,id=(pzHash(q,7)*.96+.02);for(let i=0;i<n;i++){const u=dir(a,i),v=b?dir(b,i):u,c=b?b[i]:a[i];for(let j=0;j<sd;j++){P.push(...a[i]);B.push(...c);Ta.push(...u);Tb.push(...v);A.push(j/sd*6.28319,id);if(i){const o=k+j,p=k+(j+1)%sd;I.push(o-sd,o,p,o-sd,p,p-sd);}}k+=sd;}});
  const G=g||new THREE.BufferGeometry(),F=(n,a,s)=>G.setAttribute(n,new THREE.Float32BufferAttribute(a,s));F('position',P,3);F('cB',B,3);F('tA',Ta,3);F('tB',Tb,3);F('aI',A,2);G.setIndex(I);G.tris=I.length/3;return G;}
const ND_G={},ndCols=N=>Math.max(1,Math.ceil(Math.sqrt(N)*1.7));
/* 1, 2, 4 ... 128 strands side by side and a few deep */
function ndRope(k){const id='r'+k;if(ND_G[id])return ND_G[id];const N=1<<k,c=ndCols(N),rows=Math.ceil(N/c),S=[],n=k<4?18:14;for(let q=0;q<N;q++){const a=c<2?0:((q%c)/(c-1)*2-1)+(pzHash(q,3)-.5)*1.1/c,b=rows<2?0:(Math.floor(q/c)/(rows-1)*2-1)+(pzHash(q,5)-.5)*.6,L=[];for(let i=0;i<=n;i++)L.push([i/n*2-1,a,b]);S.push([L]);}return ND_G[id]=ndTubes(S,k<3?10:k<5?6:4);}
const ND_HN={3:9,4:16,5:28,6:46,7:74},ND_HR={3:.0062,4:.0050,5:.0041,6:.0031,7:.0022};
/* the heap: radius 1, about 1 high. The tangle goes anywhere; the nest goes round */
function ndHeap(k){k=clamp(k,3,7);const id='h'+k;if(ND_G[id])return ND_G[id];const r=mulberry(k*31),N=ND_HN[k],n=22,S=[];for(let q=0;q<N;q++){const A=[],B=[],y0=q/N,R0=Math.sqrt(r())*.72,a0=r()*6.28,cx=Math.cos(a0)*R0*.55,cz=Math.sin(a0)*R0*.55,w=2.2+r()*2.6,e=.30+r()*.42,ph=r()*6.28,f=1+Math.floor(r()*3);
    const rr=.94*Math.pow(1-y0*.86,.7)*(.42+.58*r()),b0=r()*6.28,up=.10+.86*y0;for(let i=0;i<=n;i++){const t=i/n,a=ph+t*w*1.9;let x=cx+Math.cos(a)*e*(1+.3*Math.sin(t*9+ph)),z=cz+Math.sin(a*1.13)*e,l=Math.hypot(x,z);if(l>.96){x*=.96/l;z*=.96/l;l=.96;}A.push([x,clamp(.08+.66*y0*(1-.45*l*l)+.12*Math.sin(t*6.28*f+ph)*(1-l*.6),.02,.95),z]);
      const b=b0+t*4.4,R=rr*(1+.05*Math.sin(t*12+ph));B.push([Math.cos(b)*R,clamp(up*(1-.40*R*R)+.05*Math.sin(t*9+ph)+.03,.02,1.04),Math.sin(b)*R]);}S.push([A,B]);}return ND_G[id]=ndTubes(S,4);}
const ND_VS=`attribute vec3 cB,tA,tB;attribute vec2 aI;uniform float uMode,uTp,uH,uR,uSag,uSp,uRow,uT,uWv,uNe,uSn;uniform vec3 uS;varying vec3 vN,vW;varying vec2 vI;
void main(){vec3 c,t;float D=1.;if(uMode<.5){float s=position.x,e=1.-s*s,m=abs(s),bn=mix(.20,1.,smoothstep(1.,.70,m)),q=uSag*(1.+.16*position.z*step(.02,uSag));
  c=vec3(s*uH,-q*e+position.z*uRow*bn,position.y*uSp*bn);c.y+=uWv*.007*e*sin(s*8.+position.y*5.-uT*13.);c.z+=uWv*.009*e*sin(s*5.+position.z*6.+uT*11.);t=normalize(vec3(uH,2.*q*s,0.));D=.86+.14*position.z;}
 else{c=mix(position,cB,uNe);t=normalize(mix(tA,tB,uNe)*uS+vec3(1e-4));D=mix(.52,1.,smoothstep(.0,.75,c.y));c.x+=uWv*.10*sin(uT*2.3+c.z*5.+aI.y*7.);c.z+=uWv*.10*cos(uT*2.0+c.x*5.+aI.y*9.);c.y+=uWv*.08*sin(uT*3.1+aI.y*20.);c.xz*=mix(uTp,1.,smoothstep(0.,.62,c.y));c*=uS;}
 vec3 u=normalize(cross(t,vec3(.13,1.,.21))),v=cross(u,t),n=u*cos(aI.x)+v*sin(aI.x);vec4 w=modelMatrix*vec4(c+n*uR,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);vI=vec2(aI.y,D);gl_Position=projectionMatrix*viewMatrix*w;if(aI.y<uSn)gl_Position=vec4(3.,3.,3.,1.);}`;
const ND_FS=`uniform vec3 uCol;uniform float uGl,uN;varying vec3 vN,vW;varying vec2 vI;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW),l=normalize(vec3(.35,1.,.25)),l2=normalize(vec3(-.6,.7,-.45));float d=.60+.36*max(0.,dot(n,l))+.16*max(0.,dot(n,l2)),s=pow(max(0.,dot(n,normalize(l+v))),34.)*.5+pow(max(0.,dot(n,normalize(l2+v))),20.)*.2;
 vec3 c=uCol*(.88+.17*fract(vI.x*7.3))*mix(vec3(.88,.76,.60),vec3(1.),smoothstep(.5,1.,vI.y))*(.55+.50*vI.y);vec3 o=(c*vec3(1.05,.99,.90)*d+vec3(1.,.93,.8)*s*uGl)*mix(1.,.92,uN);o=mix(o,1.-exp(-o*1.5),smoothstep(.45,1.,max(o.r,max(o.g,o.b))));gl_FragColor=vec4(o,1.);}`;
const ndMat=()=>{const v=x=>({value:x});return new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:ND_VS,fragmentShader:ND_FS,uniforms:{uMode:v(0),uTp:v(.62),uH:v(.1),uR:v(.01),uSag:v(0),uSp:v(0),uRow:v(0),uT:FX.time,uWv:v(0),uNe:v(0),uSn:v(0),uS:v(new THREE.Vector3(1,1,1)),uCol:v(new THREE.Color(.95,.88,.72)),uGl:v(.3),uN:FX.night}});};
/* raw and floury, then glossy and gold, then grey and swollen */
const _ndc=new THREE.Color();function ndColour(m,p){const U=m.uniforms;U.uCol.value.setRGB(.965,.905,.76).lerp(_ndc.setRGB(.975,.845,.52),smooth(.15,.9,p)).lerp(_ndc.setRGB(.83,.755,.60),smooth(1.35,2.1,p));U.uGl.value=lerp(.08,.85,smooth(.05,.5,p))*(1-.5*smooth(1.4,2.1,p));}
/* the soup: a disc with oil on it. uC what colour, uB what the spoon of sauce does to it, uO oil */
const ndSoupM=()=>{const v=x=>({value:x});return new THREE.ShaderMaterial({uniforms:{uC:v(new THREE.Color()),uB:v(new THREE.Color()),uK:v(0),uO:v(.3),uT:FX.time,uN:FX.night,uS:v(0),uP:v(0)},vertexShader:'varying vec3 vW;varying vec2 vU;void main(){vU=position.xz;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform vec3 uC,uB;uniform float uK,uO,uT,uN,uS,uP;varying vec3 vW;varying vec2 vU;${GLSL_NOISE}
  void main(){float r=length(vU);vec3 V=normalize(cameraPosition-vW);vec2 p=vU+.02*vec2(sin(uT*.7+vU.y*7.),cos(uT*.6+vU.x*7.));float a=atan(p.y,p.x)+r*2.4;float sw=vn(vec2(a*1.6+4.,r*5.+uS))*.6+vn(p*5.+9.)*.4;vec3 c=uC*(.86+.22*vn(p*3.+uT*.05));c=mix(c,uB,uK*mix(1.,smoothstep(.36,.70,sw),uP));
   float o=0.,e=0.;for(int k=0;k<2;k++){float z=k==0?5.5:10.;vec2 q=p*z+float(k)*7.3+vec2(uT*.03,0.),i=floor(q),f=fract(q)-.5;float h=h21(i+3.),R=(.12+.26*h)*step(1.-uO,h21(i+9.)),d=length(f-(vec2(h21(i),h21(i+5.))-.5)*.35);o=max(o,smoothstep(R,R-.04,d));e=max(e,smoothstep(.05,.0,abs(d-R+.02))*step(.01,R));}
   c=mix(c,c*1.35+vec3(.10,.055,.01),o*.55);c+=vec3(.30,.20,.09)*e*.45;c*=mix(1.,.62,smoothstep(.80,1.,r));vec3 n=normalize(vec3(.04*sin(vU.x*23.+uT*1.7),1.,.04*cos(vU.y*21.+uT*1.3)));float s=pow(max(0.,dot(n,normalize(normalize(vec3(.35,1.,.25))+V))),90.)*.55+pow(max(0.,dot(n,normalize(normalize(vec3(-.6,.7,-.45))+V))),40.)*.22;
   vec3 g=c*vec3(1.03,.98,.90)+vec3(1.,.92,.78)*(s+.10*pow(1.-clamp(V.y,0.,1.),3.));gl_FragColor=vec4(g*mix(1.,.92,uN),1.);}`});};
const ndDisc=new THREE.CircleGeometry(1,48).rotateX(-Math.PI/2);

/* ---- one piece of something on top, standing on y, turned by a; s a number of its own so no two are alike ---- */
function ndPiece(p,t,x,y,z,a,s){const r=mulberry(Math.floor(s*977)+11),C=h=>new THREE.Color(h),q=.92+.18*r();p.at(x,y,z,a);
  const sheet=(f,nu,nv,c)=>{for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)p.quad(f(i/nu,(j+1)/nv),f((i+1)/nu,(j+1)/nv),f((i+1)/nu,j/nv),f(i/nu,j/nv),typeof c==='function'?c((i+.5)/nu,(j+.5)/nv):c);};
  if(t==='o'){for(let k=0;k<4;k++){const e=k*1.7+s*6,R=k?.0135:0,g=k%2?0x4f9a2e:0x7cbc48;p.geo(new THREE.TorusGeometry(.0058*q,.0019,5,12),C(g),new THREE.Matrix4().makeRotationX(Math.PI/2+(r()-.5)*.7).setPosition(Math.cos(e)*R,.0032+.0012*(k%2),Math.sin(e)*R));}}
  else if(t==='g'){const L=.030*q;for(const e of[-.35,.4]){const c=Math.cos(e),d=Math.sin(e),R=(u,h,v)=>[u*c+v*d,h,-u*d+v*c];sheet((u,v)=>R((u-.5)*.010*(1.1-.3*v),.0035+.0035*Math.sin(u*3.14),-L+v*L),2,2,C(0xe6eecb));sheet((u,v)=>R((u-.5)*.032*Math.sin(Math.PI*(.12+.80*v)),.0045+.0060*Math.sin(v*5+s*6)*(Math.abs(u-.5)*1.6)+.0045*Math.sin(v*3.14),v*L*1.05),4,5,(u,v)=>C(Math.abs(u-.5)<.14?0x9cc060:v>.5?0x2f6a26:0x3f822c));}}
  else if(t==='e'){const E=new THREE.SphereGeometry(1,18,8,0,6.2832,Math.PI/2,Math.PI/2);p.geo(E,(c,X,Y)=>c.setRGB(.97,.95,.90).multiplyScalar(.90+.1*clamp(1+Y/.02,0,1)),new THREE.Matrix4().makeScale(.0205*q,.0125,.0262*q).setPosition(0,.0135,0));const n=22,yR=.60,d=(w,h,c0,c1)=>{const k=p.k;p.v(0,h,.0015,0,1,0,c0);for(let i=0;i<=n;i++){const e=i/n*6.2832;p.v(Math.cos(e)*.0205*q*w,h-(w<1?.0008:0),Math.sin(e)*.0262*q*w+(w<1?.0015:0),0,1,0,c1);if(i)p.i.push(k,k+i+1,k+i);}};d(1,.0137,C(0xfffaf0),C(0xf6efdf));d(yR,.0148,C(0xf08a18),C(0xf6ac34));d(yR*.55,.0152,C(0xea7410),C(0xf08a18));}
  else if(t==='m'){const c=C(0x7c5230),R=.0185*q;p.geo(new THREE.SphereGeometry(1,16,7,0,6.2832,0,Math.PI/2),(K,X,Y,Z)=>{const u=X/R,v=Z/R,e=Math.min(Math.abs(u),Math.abs(v),Math.abs(u-v)*.7);K.copy(c).multiplyScalar(.82+.3*vnoise(X*240+9,Z*240));if(e<.10&&Math.hypot(u,v)<.72)K.setRGB(.93,.84,.68);},new THREE.Matrix4().makeScale(R,.0098,R).setPosition(0,.0035,0));p.tube([0,.0036,0],[0,.0008,0],R,R*.90,16,0xd8b98a,true);}
  else if(t==='f'){const h=.0135*q,w=.0128;p.box(-w,0,-w,w,h,w,C(0xfaf3e0));for(const e of[0,1])p.quad([-w*.82,h+.0004,w*.82],[w*.82,h+.0004,w*.82],[w*.82,h+.0004,-w*.82],[-w*.82,h+.0004,-w*.82],C(0xe2b262));p.quad([-w*.6,h+.0007,w*.55],[w*.5,h+.0007,w*.6],[w*.55,h+.0007,-w*.5],[-w*.55,h+.0007,-w*.6],C(0xefcb8c));for(const e of[-1,1]){p.box(-w-.0004,h*.80,e*w-.0006,w+.0004,h+.0003,e*w+.0006,C(0xcf9a48));p.box(e*w-.0006,h*.80,-w,e*w+.0006,h+.0003,w,C(0xcf9a48));}}
  else if(t==='b'){const H=(u,v)=>.0045+.0038*Math.sin(u*5.5+s*9)*Math.cos(v*3+s*5);sheet((u,v)=>{const X=(u-.5)*2,Z=(v-.5)*2,k=1-.16*(X*X*Z*Z);return[X*.0225*q*k,H(u,v),Z*.0150*k];},11,7,(u,v)=>{const f=vnoise(u*5+s*30,v*9),c=C(0x6e3a29).lerp(C(0xb07a5e),smooth(.45,.9,f)*.7);return v>.86?C(0xe2c6a4):c;});}
  else if(t==='h'){for(let k=0;k<3;k++){const o=(k-1)*.0108,h=.0035+k*.0016;sheet((u,v)=>[(u-.5)*.040*q*(1-.25*(v-.5)*(v-.5)*4),h+.0042*Math.sin(u*3.14)*(v<.5?v*2:2-v*2),o+(v-.5)*.0125],5,2,(u,v)=>C(v<.5&&k===0?0xd29a52:u>.4&&u<.6?0xf6e6cc:0xefdabb));}}
  else if(t==='s'){for(let k=0;k<4;k++){const e=r()*6.28,L=.017,X=(r()-.5)*.014,Z=(r()-.5)*.014,cc=Math.cos(e),d=Math.sin(e);let A=null;for(let i=0;i<=4;i++){const u=i/4*2-1,b=.006*(1-u*u),P=[X+cc*u*L-d*b,.0030+k*.0014+.0015*(1-u*u),Z+d*u*L+cc*b];if(A)p.tube(A,P,.0017,.0017,5,0xf4f2e4);A=P;}p.geo(new THREE.SphereGeometry(1,7,5),C(0xe8cf58),new THREE.Matrix4().makeScale(.0036,.0026,.0028).setPosition(A[0],A[1],A[2]));}}
  else if(t==='p'){for(let k=0;k<5;k++){const e=(k-2)*.28+(r()-.5)*.5,L=.0135*(.8+.4*r()),X=(k-2)*.0042,c=k%2?0xe85a7a:0xf0a0b4;p.tube([X-Math.sin(e)*L,.0024+k%2*.0018,-Math.cos(e)*L],[X+Math.sin(e)*L,.0030+k%2*.0022,Math.cos(e)*L],.0021,.0019,5,c,true);}}
  else if(t==='c'){const n=5;for(let k=0;k<n;k++){const e=r()*6.28,d=k?.004+r()*.013:0,R=(k?.0028+r()*.0030:.0082)*q,c0=C(0xd8301a),c1=C(0xa81608),X=Math.cos(e)*d,Z=Math.sin(e)*d,o=p.k;p.v(X,.0022,Z,0,1,0,c0);for(let i=0;i<=10;i++){const b=i/10*6.2832;p.v(X+Math.cos(b)*R,.0008,Z+Math.sin(b)*R,Math.cos(b)*.5,.85,Math.sin(b)*.5,c1);if(i)p.i.push(o,o+i+1,o+i);}if(k<3)p.box(X-.0014,.0020,Z-.0010,X+.0014,.0030,Z+.0010,C(k%2?0x8a1a08:0xf0c060));}}
  else if(t==='z'){for(let k=0;k<9;k++){const e=r()*6.28,d=Math.sqrt(r())*.0165;p.geo(new THREE.SphereGeometry(1,5,4),C(k%4?0xf6e6bc:0x3a3028),new THREE.Matrix4().makeRotationY(e).multiply(new THREE.Matrix4().makeScale(.0021,.0011,.0013)).setPosition(Math.cos(e*3)*d,.0014,Math.sin(e*3)*d));}}
  p.m=null;}

/* ---- the bowls, baskets, tools ---- */
function ndGeo(n){if(ND_G[n])return ND_G[n];let g;
  if(n==='bs'||n==='bl'){const S=ND_SZ[n[1]],{R,r,h}=S,ln=.007+h*.68;g=wkGeo(p=>{const out=[[0,.004],[r*.78,.004],[r*.80,0],[r*.90,0],[r*.94,.007]],inn=[];for(let i=0;i<=9;i++){const y=lerp(.009,h,i/9);out.push([r+(R-r)*Math.pow((y-.009)/(h-.009),.62),y]);}inn.push([R-.001,h+.0016]);for(let i=9;i>=0;i--){const y=lerp(.007,h-.001,i/9);inn.push([ndRad(S,y)+.0008,y]);}inn.push([r*.4,.0062],[0,.006]);
      const N=48,A=new THREE.Color(),B=new THREE.Color();wkLathe(p,out,(C,x,y,z)=>{const a=Math.atan2(z,x);C.setHex(0x24485c);if(y>h*.80)C.setHex(0xe9e2cc);if(y>h*.66&&y<h*.80&&Math.sin(a*14)>.1)C.setHex(0xe9e2cc);if(y>h*.95)C.setHex(0x8e2a1c);if(y<.008)C.setHex(0xb49a78);},N);wkLathe(p,inn,(C,x,y,z)=>{C.setRGB(.955,.925,.85);if(y>h-.0015)C.setHex(0x8e2a1c);else C.multiplyScalar(lerp(.78,1,smooth(.0,h,y)));},N);
      /* the line to fill it to */const y=ln,q=ndRad(S,y)-.0004;for(let i=0;i<48;i++){const a=i/48*6.2832,b=(i+1)/48*6.2832,Q=(e,Y,k)=>[Math.cos(e)*k,Y,Math.sin(e)*k],q2=ndRad(S,y+.0034)-.0004;p.quad(Q(b,y,q),Q(a,y,q),Q(a,y+.0034,q2),Q(b,y+.0034,q2),0xb8321e);}});}
  else if(n==='basket')g=wkGeo(p=>{const R=.103,W=0xc9a25c,D=0x8a6430,pr=y=>R*Math.pow(clamp((y+.150)/.150,0,1),.42)*.99+.004;for(let i=0;i<20;i++){const a=i/20*6.2832;let A=null;for(let j=0;j<=6;j++){const y=-.146+j/6*.146,P=[Math.cos(a)*pr(y),y,Math.sin(a)*pr(y)];if(A)p.tube(A,P,.0017,.0017,4,i%2?W:0xb58c48);A=P;}}for(const y of[-.128,-.10,-.072,-.044,-.018])p.geo(new THREE.TorusGeometry(pr(y),.0017,4,28).rotateX(Math.PI/2),D,new THREE.Matrix4().setPosition(0,y,0));
    p.geo(new THREE.TorusGeometry(R,.0052,7,32).rotateX(Math.PI/2),0xa67a3c);p.tube([0,-.002,R-.004],[0,.030,R+.10],.0062,.0080,8,0x9a7038);p.tube([0,.030,R+.10],[0,.066,R+.30],.0110,.0135,10,0xb58a4c,true);for(const e of[.012,.05])p.tube([0,.030+e*.18,R+.10+e],[0,.0318+e*.18,R+.106+e],.0125,.0125,10,0x7a2a1c,true);});
  else if(n==='ladle')g=wkGeo(p=>{wkLathe(p,[[0,.001],[.020,.003],[.034,.014],[.040,.032],[.0385,.032],[.032,.0155],[.019,.0052],[0,.0032]],0x9a6a3a,22);p.tube([0,.030,.036],[0,.115,.095],.0058,.0058,8,0x8a5c30);p.tube([0,.115,.095],[0,.225,.160],.0068,.0078,8,0xa87440,true);});
  else if(n==='spoon')g=wkGeo(p=>{p.geo(new THREE.SphereGeometry(1,14,8,0,6.2832,Math.PI/2,Math.PI/2),0xf0ece0,new THREE.Matrix4().makeScale(.0155,.0085,.021).setPosition(0,.010,0));p.tube([0,.011,.018],[0,.060,.115],.0048,.0060,8,0xf0ece0,true);});
  else if(n==='sticks')g=wkGeo(p=>{for(const e of[-1,1]){p.tube([e*.0045,0,0],[e*.009,.105,.075],.0018,.0032,7,0x7a2a1c);p.tube([e*.009,.105,.075],[e*.0125,.190,.136],.0032,.0040,7,0x5a1a14,true);p.tube([e*.0110,.150,.1075],[e*.0113,.156,.1118],.0045,.0045,7,0xd8a848,true);}});
  else if(n==='cloth')g=wkGeo(p=>{/* a bowl with a lid on, tied up in a cloth */const c=0x9a2a20,c2=0xb8402e;const F=(u,v)=>{const a=u*6.2832,q=1+.035*Math.sin(a*8)*smooth(.35,1,v),R=v<.62?lerp(.088,.142,Math.sin(v/.62*1.57)):lerp(.142,.020,Math.pow((v-.62)/.38,.8)),y=v<.62?v/.62*.085:.085+.055*Math.pow((v-.62)/.38,1.3);return[Math.cos(a)*R*q,y,Math.sin(a)*R*q];};for(let i=0;i<32;i++)for(let j=0;j<10;j++)p.quad(F((i+1)/32,j/10),F(i/32,j/10),F(i/32,(j+1)/10),F((i+1)/32,(j+1)/10),i%8<1?0xe8d4a0:i%2?c:c2);
      p.geo(new THREE.SphereGeometry(1,12,8),c2,new THREE.Matrix4().makeScale(.030,.021,.024).setPosition(0,.146,0));for(const e of[-1,1])for(const f of[.5,-.4]){p.at(0,0,0,f);const Z=[[e*.012,.148,-.012],[e*.012,.148,.012],[e*.080,.182,.026],[e*.094,.160,-.018]];p.quad(...Z,c);p.quad(Z[1],Z[0],Z[3],Z[2],c2);p.m=null;}});
  else if(n==='tray')g=wkGeo(p=>{p.box(-.19,0,-.15,.19,.008,.15,0x7a3a24,true);for(const e of[-1,1]){p.box(e*.186-.006,0,-.15,e*.186+.006,.020,.15,0x5a2418,true);p.box(-.19,0,e*.146-.006,.19,.020,e*.146+.006,0x5a2418,true);}});
  else if(n[0]==='T'){const t=n[1];g=wkGeo(p=>{for(let i=0;i<(t==='z'?5:t==='e'||t==='c'?1:2);i++)ndPiece(p,t,(i%2)*.014-(t==='e'||t==='c'?0:.007),.003*i,(i>>1)*.012-.004,i*2.1,i*.37+.1);});}
  g.computeBoundingSphere();return ND_G[n]=g;}
let _ndTM=null;const ndTopM=()=>_ndTM||(_ndTM=(m=>{m.fragmentShader=wkBright(m.fragmentShader);return m;})(warmMat({gl:.55})));

/* ---- a view of one: made as they're wanted and used again ---- */
const _ndFree=[];
function ndView(){const q=_ndFree.pop();if(q)return q;const g=new THREE.Group(),V={g,key:'',L:.1,yaw:0},M=(geo,mat)=>{const m=new THREE.Mesh(geo||new THREE.BufferGeometry(),mat);m.frustumCulled=false;m.visible=false;g.add(m);return m;};
  V.ro=M(ndRope(0),ndMat());V.he=M(ndHeap(6),ndMat());V.he.material.uniforms.uMode.value=1;V.bk=M(ndGeo('basket'),wkMat());V.bo=M(ndGeo('bs'),wkShine());V.br=M(ndDisc,ndSoupM());V.tp=M(null,ndTopM());V.cl=M(ndGeo('cloth'),wkMat());V.tr=M(ndGeo('tray'),wkMat());V.sh=M(PZ_SHG,PZ_SHM);V.sh.position.y=.0012;V.sh.renderOrder=1;return V;}
function ndDrop(V){if(V.g.parent)V.g.parent.remove(V.g);V.tn=undefined;V.pl=undefined;V.L=.1;for(const m of V.g.children)m.visible=false;_ndFree.push(V);}
/* what's on top of one bowl gets built again in any one frame, unless it's the one you're working on */
let _ndB=-1;
const ND_MIX=new THREE.Color();
/* mode: 'rope' on the board or stretched {h,sag,wv}, 'bunch' over your hands, 'basket' (y how deep), 'bowl' */
function ndDraw(it,V,mode,o){const ck=o.ck,p=ndDone(it,ck),bowl=mode==='bowl',box=it.box===1;V.ro.visible=mode==='rope'||mode==='bunch';V.bk.visible=mode==='basket';V.bo.visible=bowl&&!box;V.cl.visible=bowl&&box;V.tr.visible=!!o.tray;V.br.visible=bowl&&!box&&(it.lv>0||!!it.sa);V.he.visible=mode==='basket'||bowl&&!box&&it.k>=0;V.tp.visible=bowl&&!box&&it.tp.length>0;V.sh.visible=o.sh!==false&&mode!=='bunch';V.tr.position.y=-.009;V.sh.scale.setScalar(bowl?.40:.30);
  if(V.ro.visible){const k=clamp(it.k,0,7),N=1<<k,U=V.ro.material.uniforms,G=ndRope(k);if(V.ro.geometry!==G)V.ro.geometry=G;const L=o.L,r=Math.sqrt(1.5e-4/(3.14159*N*2*Math.max(.07,L)))*(k>2?1.75:k?1.3:1.1),c=ndCols(N);U.uR.value=r;U.uH.value=o.h;U.uSag.value=o.sag||0;U.uSp.value=c>1?Math.min(.092,c*r*1.15):0;U.uRow.value=N>1?Math.min(.030,Math.ceil(N/c)*r*1.1):0;U.uWv.value=o.wv||0;U.uSn.value=it.sn*.8;U.uMode.value=0;ndColour(V.ro.material,p);V.ro.position.y=o.y||0;V.sh.visible=mode==='rope';V.sh.scale.set(o.h*2.5,1,.22);}
  if(V.he.visible){const k=clamp(it.k,3,7),U=V.he.material.uniforms,G=ndHeap(k);if(V.he.geometry!==G)V.he.geometry=G;U.uR.value=ND_HR[k]*(1+.45*smooth(1.2,2.1,p))*(1+.12*smooth(.3,1,p));U.uSn.value=it.sn*.7;ndColour(V.he.material,p);
    if(bowl){const S=ND_SZ[it.sz],R=S.R*.845,top=ndTopY(it,0,0)-.006;U.uNe.value=it.ne;U.uTp.value=.56;U.uWv.value=o.wv||0;U.uS.value.set(R,Math.max(.012,(top-S.h*.20)*(1-(o.eat||0)*.8)),R);V.he.position.set(0,S.h*.20,0);if(o.eat)U.uSn.value=Math.min(.97,o.eat*.95);U.uCol.value.lerp(ND_MIX.setRGB(...(it.br?ND_BR[it.br][1]:[.9,.8,.6])),it.lv>0?.13:0);}
    else{U.uNe.value=0;U.uTp.value=.40;U.uWv.value=o.wv||0;U.uS.value.set(.078,.105,.078);V.he.position.set(0,-.142+(o.fl||0),0);}}
  if(bowl&&!box){const S=ND_SZ[it.sz];if(V.bo.geometry!==ndGeo('b'+it.sz))V.bo.geometry=ndGeo('b'+it.sz);const y=ndLv(it)*(o.eat?1-.72*o.eat:1),U=V.br.material.uniforms;V.br.position.y=it.lv>0?Math.max(.0135,y):.0125;const R=ndRad(S,V.br.position.y)*(it.lv>0?1:.86);V.br.scale.set(R,1,R);const b=it.sa?ND_SA[it.sa][1]:null;
    if(it.br){U.uC.value.setRGB(...ND_BR[it.br][1]);if(b)U.uC.value.lerp(ND_MIX.setRGB(...b),it.sa==='y'?.10:.20);U.uK.value=b&&it.ne<.3?.35*(1-it.ne/.3):0;U.uP.value=1;U.uO.value=it.br==='r'?.75:it.sa==='t'?.35:.45;}else{U.uC.value.setRGB(...(b||[.8,.6,.3]));U.uK.value=0;U.uP.value=0;U.uO.value=.1;}if(b)U.uB.value.setRGB(...b);
    /* what's on top is built again only when something's gone on or come off. Where the noodles have settled since, it goes up or down with them */
    const n=it.tp.length,sig=n+','+it.sz+','+(it.k<0?0:1)+','+(o.eat||0),yy=ndTopY(it,0,0);if(n&&V.tn!==sig+it.id&&(o.mine||_ndB!==FX.time.value)){_ndB=FX.time.value;V.tn=sig+it.id;V.ty=yy;const P_=new GB();it.tp.forEach(([t,x,z],i)=>{if(o.eat&&i/n<o.eat*1.15)return;let y=ndTopY(it,x,z);if(!'cz'.includes(t))y+=Math.min(.012,.0035*it.tp.slice(0,i).filter(q=>!'cz'.includes(q[0])&&Math.hypot(q[1]-x,q[2]-z)<.017).length);if(it.k<0)y-=.003;ndPiece(P_,t,x,y,z,pzHash(Math.round(x*400),Math.round(z*400)+7)*6.283,pzHash(Math.round(z*400),Math.round(x*400)+3));});
      V.tp.geometry.dispose();V.tp.geometry=P_.build();V.tp.geometry.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(P_.k*2),2));}V.tp.position.y=n?yy-(V.ty||yy):0;if(!V.tn||!V.tn.endsWith(it.id))V.tp.visible=false;}}

/* ---------- the building ----------
   Grey brick with an open timber front, a porch on red posts, lanterns, and a vent in the roof that never stops steaming */
const NDK={id:'noodle',ready:false,sh:null,s:null,objs:new Map(),views:new Map(),q:[],guests:[],tkt:new Map(),tag:'',n:0,spot:null,meal:null,run:null,back:0,t:0,spec:null,said:0,sl:0,lad:'Little Rusk',out_:0,steps:null,tool:null};
const ND_WIN=[[-5.4,1.45,1.0,2.12],[4.35,5.75,1.0,2.12]],ND_DOOR=[2.3,3.7,2.42],ND_H=3.62;
function*ndOutside(K,g){const b=new GB(true),B=(...a)=>YUK.box(b,...a),hx=ND_HX,hz=ND_HZ,T=.25,W=YUC_.wood,H=ND_H;b.fd=[0,0,0,0];
  B(-hx-.5,-.9,-hz-.5,hx+.5,-.015,hz+2.3,YUC_.stone,7,.3);B(ND_DOOR[0]-.3,-.9,hz+2.3,ND_DOOR[1]+.3,-.13,hz+2.75,YUC_.stone2,7,.2);
  B(-hx,-.1,-hz,hx,H,-hz+T,YUC_.brick,2,.31);for(const s of[-1,1])B(s<0?-hx:hx-T,-.1,-hz,s<0?-hx+T:hx,H,hz,YUC_.brick,2,.42);
  /* the front: brick to the sill, open above it, papered lattice over the openings */
  const F=(x0,x1,y0,y1,c,k)=>{if(x1-x0>.02&&y1-y0>.02)B(x0,y0,hz-T,x1,y1,hz,c,k,.37,true);};const c=[-hx,ND_WIN[0][0],ND_WIN[0][1],ND_DOOR[0],ND_DOOR[1],ND_WIN[1][0],ND_WIN[1][1],hx];for(const i of[0,2,4,6])F(c[i],c[i+1],0,2.72,i===0||i===6?YUC_.brick:W,i===0||i===6?2:12);F(-hx,hx,2.72,H,W,12);
  for(const[x0,x1,y0,y1]of ND_WIN){F(x0,x1,0,y0-.06,YUC_.brick,2);B(x0-.08,y0-.08,hz-.36,x1+.08,y0,hz+.16,0x7a4a30,12,.2,true);YUK.q(b,[x0,y1,hz-.08],[x1,y1,hz-.08],[x1,2.72,hz-.08],[x0,2.72,hz-.08],W,4,.71,x1-x0,.60);YUK.q(b,[x1,y1,hz-.12],[x0,y1,hz-.12],[x0,2.72,hz-.12],[x1,2.72,hz-.12],W,4,.71,x1-x0,.60);B(x0,y1-.05,hz-.2,x1,y1+.03,hz+.02,W,12,.4,true);const n=Math.max(1,Math.round((x1-x0)/1.72));for(let i=0;i<=n;i++)B(lerp(x0,x1,i/n)-.045,y0,hz-.2,lerp(x0,x1,i/n)+.045,2.72,hz+.02,W,12,.5,true);}
  YUK.q(b,[ND_DOOR[0],ND_DOOR[2],hz-.08],[ND_DOOR[1],ND_DOOR[2],hz-.08],[ND_DOOR[1],2.72,hz-.08],[ND_DOOR[0],2.72,hz-.08],W,4,.71,1.4,.3);
  /* the doors, folded back against the wall either side */
  for(const[x,e]of[[ND_DOOR[0]-.02,-1],[ND_DOOR[1]+.02,1]])for(const k of[0,1]){const x0=x+e*(k*.05+.02),z1=hz+.62+k*.04;YUK.q(b,[x0,.02,hz+.02],[x0,.02,z1],[x0,2.38,z1],[x0,2.38,hz+.02],0x7e2a22,5,.55,.62,2.36);}
  yield;
  /* posts, beams with brackets, the porch roof and the big one over it */
  const Z=hz+1.75;for(const x of[-6.2,-3.1,0,2.15,3.85,6.2]){YUK.column(b,x,Z,-.02,2.86,.115,YUC_.red);}B(-6.5,2.66,Z-.12,6.5,3.02,Z+.12,0xffffff,6,.4,true);for(let i=0;i<=9;i++)YUK.bracket(b,-6.2+i*12.4/9,3.02,Z,1,[0x2f6a5a,0x7a3a2a],.55);
  {const n=12,X=7.15,z1=hz+2.75;for(let i=0;i<n;i++){const u0=-1+2*i/n,u1=-1+2*(i+1)/n,L=u=>Math.pow(Math.abs(u),5)*.34,m=q=>[[u0*X,0,3,.6],[u1*X,0,3,.6],[u1*X,3,3,.6],[u0*X,3,3,.6]][q],P=[[u0*X,2.98+L(u0),z1],[u1*X,2.98+L(u1),z1],[u1*X,3.80,hz-.05],[u0*X,3.80,hz-.05]];b.quad(...P,YUC_.tile,[0,1,2,3].map(m));b.quad(...[1,0,3,2].map(q=>[P[q][0],P[q][1]-.10,P[q][2]]),0x6a4030,[[0,0,12,.2],[1,0,12,.2],[1,1,12,.2],[0,1,12,.2]]);b.quad([P[0][0],P[0][1]-.12,z1],[P[1][0],P[1][1]-.12,z1],P[1],P[0],0x3e4446);}for(const s of[-1,1])b.tube([s*X,3.38,z1],[s*(hx+.3),3.86,hz-.05],.09,.09,6,0x3e4446);}
  yield;YUK.roof(b,{hw:hx+.95,hd:hz+.95,y:H-.05,h:2.45,t:'gable',c:YUC_.tile,sd:.6,lift:.7,end:.9,wx:hx,wz:hz,nu:8,nv:4});for(const s of[-1,1])YUK.gable(b,s*(hx-.02),hz,H-.1+.22,2.1,YUC_.brick,2,.3,s);
  /* the vent */{const x=-3.4,z=2.7;B(x-.42,4.2,z-.42,x+.42,5.35,z+.42,0x5a4030,12,.3);for(const s of[-1,1])for(let k=0;k<4;k++)B(x-.36,5.42+k*.10,z+s*.36-.02,x+.36,5.47+k*.10,z+s*.36+.02,0x6e4a34,0,0,true);for(const e of[-1,1])for(const f of[-1,1])B(x+e*.36-.05,5.35,z+f*.36-.05,x+e*.36+.05,5.86,z+f*.36+.05,0x4a3022);b.at(x,5.84,z,0);YUK.roof(b,{hw:.80,hd:.80,y:0,h:.5,t:'cone',c:YUC_.tile,lift:.16,wx:.4,wz:.4,nu:4,nv:2,nh:2});b.m=null;}
  yield;
  /* lanterns: eleven, and one's out */for(let i=0;i<11;i++){const x=-6.0+i*1.2,out=i===7;YUK.lantern(b,x,2.44-.05*Math.cos(i*1.9),Z+.02,.78,out?0x4a2420:i%3===1?YUC_.lan2:YUC_.lan);}
  /* a cloth hung out on a pole, a low table for anybody the room can't hold, steamers, a water jar, firewood */
  for(const[x,c1_,k]of[[-6.75,0x9a2a20,3],[6.75,0x9a2a20,8]]){b.tube([x,3.1,Z-.1],[x,3.1,Z+1.25],.028,.028,6,0x3a2a20);for(const e of[-1,1])YUK.q(b,e>0?[x+.012,1.35,Z+1.12]:[x-.012,1.35,Z+.30],e>0?[x+.012,1.35,Z+.30]:[x-.012,1.35,Z+1.12],e>0?[x+.012,3.08,Z+.30]:[x-.012,3.08,Z+1.12],e>0?[x+.012,3.08,Z+1.12]:[x-.012,3.08,Z+.30],c1_,13,.2,.8,1.7);}
  for(const x of[-4.6,-1.7]){const z=hz+1.0;b.tube([x,0,z],[x,.42,z],.05,.05,6,W);b.tube([x,.42,z],[x,.47,z],.36,.36,16,0x7a4a30,true);for(const s of[-1,1]){b.tube([x+s*.72,0,z],[x+s*.72,.40,z],.13,.155,10,0x8a5a38,true);b.seat(x+s*.72,z,s*Math.PI/2,.40,true);}}
  {const x=5.55,z=hz+.62,p=YUPOT;for(let j=1;j<p.length;j++)b.tube([x,p[j-1][0]*1.05,z],[x,p[j][0]*1.05,z],p[j-1][1]*1.05,p[j][1]*1.05,14,0x4f6a62);b.tube([x,.80,z],[x,.815,z],.21,.21,14,0x7a5a3a,true);for(let k=0;k<4;k++){b.tube([4.72,.02+k*.13,z],[4.72,.135+k*.13,z],.25,.25,18,k%2?0xc9a25c:0xb58c48);b.tube([4.72,.135+k*.13,z],[4.72,.15+k*.13,z],.262,.262,18,0x8a6430,true);}b.tube([4.72,.54,z],[4.72,.60,z],.25,.10,18,0xc9a25c,true);}
  for(let j=0;j<4;j++)for(let i=0;i<9;i++){const x=-hx-.42-(j%2)*.03,z=-3.4+i*.24+(j%2)*.12;b.tube([x-.28,.12+j*.2,z],[x+.28,.12+j*.2,z],.105,.10,6,(i+j)%3?0x7a5636:0x94683c,true);}
  const m=new THREE.Mesh(b.build(),yuMat);m.castShadow=GFX.q>=2;m.receiveShadow=true;g.add(m);yield;
  /* the name over the door, and the cloths' own words */
  {const t=canTex(512,118,(c,w,h)=>{c.fillStyle='#26150f';c.fillRect(0,0,w,h);c.strokeStyle='#c8963c';c.lineWidth=6;c.strokeRect(7,7,w-14,h-14);yuSeal(c,58,h/2,68,41,'#d0452e');yuSeal(c,w-58,h/2,68,42,'#d0452e');c.fillStyle='#f0cf80';c.textAlign='center';c.textBaseline='middle';c.font='600 48px Georgia, serif';c.fillText('The Long Answer',w/2,h/2+2);}),f=new THREE.Mesh(new THREE.PlaneGeometry(4.0,.92),new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.3}));f.position.set(-.6,3.44,hz+2.62);f.rotation.x=-.10;g.add(f);const p=new GB(true);p.fd=[0,0,0,0];p.at(-.6,3.44,hz+2.60,0);YUK.box(p,-2.08,-.52,-.08,2.08,.52,0,0x3a2018,12,.3,true);const q=new THREE.Mesh(p.build(),yuMat);q.rotation.x=0;g.add(q);
   const v=canTex(128,256,(c,w,h)=>{c.fillStyle='#9a2a20';c.fillRect(0,0,w,h);c.fillStyle='#f3e2b8';yuSeal(c,w/2,56,72,44,'#f3e2b8');c.save();c.translate(w/2,166);c.rotate(Math.PI/2);c.textAlign='center';c.textBaseline='middle';c.font='700 44px Georgia, serif';c.fillText('NOODLES',0,2);c.restore();}),vm=new THREE.MeshLambertMaterial({map:v,emissive:0xffffff,emissiveMap:v,emissiveIntensity:.15});for(const x of[-6.75,6.75])for(const e of[-1,1]){const f=new THREE.Mesh(new THREE.PlaneGeometry(.74,1.5),vm);f.position.set(x+e*.016,2.24,Z+.71);f.rotation.y=e*Math.PI/2;g.add(f);}}
  const farW=new THREE.Group();g.add(farW);for(const[a,c,y0,y1]of[...ND_WIN,[ND_DOOR[0],ND_DOOR[1],0,ND_DOOR[2]]]){const w=new THREE.Mesh(new THREE.PlaneGeometry(c-a,y1-y0),new THREE.MeshBasicMaterial({color:0xffd08a}));w.position.set((a+c)/2,(y0+y1)/2,hz-.25);farW.add(w);winMats.push(w.material);}K.farW=farW;}

/* ---- labels: one picture for the lot, a card in front of everything there is ---- */
const ndLabs=()=>[...['A','B'].flatMap(k=>[[k,'dough',-.575,.018,.012,.17,.9],[k,'bin',.61,-.012,.012,.10,.9]]),...['C','D'].flatMap(k=>[...ND_TUBS.map(([t,u,w],i)=>[k,ND_N[t],u,i<5?.552:w-.090,i<5?.008:.052,.178,i<5?1.05:.80]),...Object.entries(ND_BRO).map(([t,[u,w]])=>[k,ND_BR[t][0],u-.090,w-.045,.030,.135,1.2,-.72]),...Object.entries(ND_BASE).map(([t,[u,w]])=>[k,ND_SA[t][0],u,w-.076,.010,.115,.95]),[k,'small',ND_BOWLS.s[0]+.01,ND_BOWLS.s[1]-.135,.012,.095,1.0],[k,'large',ND_BOWLS.l[0]+.01,ND_BOWLS.l[1]-.160,.012,.095,1.0],[k,'bin',ND_BIN[0],ND_BIN[1]-.080,.010,.075,.9]])];
function ndLabels(K,g){const L=ndLabs(),names=[...new Set(L.map(l=>l[1]))],W_=512,CW=256,CH=512/12;const tex=canTex(512,512,c=>{c.clearRect(0,0,512,512);names.forEach((t,i)=>{const x=(i%2)*CW,y=Math.floor(i/2)*CH;c.fillStyle='#fbf1d8';c.fillRect(x+1,y+1,CW-2,CH-2);c.strokeStyle='#8e2a1c';c.lineWidth=3;c.strokeRect(x+4,y+4,CW-8,CH-8);c.fillStyle='#2a1610';c.textAlign='center';c.textBaseline='middle';const s=ndCap(t),wd=L.find(l=>l[1]===t)[5],sq=wd/.034/(CW/CH);let f=33;do c.font='800 '+f+'px Rubik, sans-serif';while(c.measureText(s).width/sq>CW-18&&--f>12);c.save();c.translate(x+CW/2,y+CH/2+1);c.scale(1/sq,1);c.fillText(s,0,0);c.restore();});});
  const P=[],U=[],N=[],C=[];for(const[k,t,u,w,h,wd,tl,ya]of L){const i=names.indexOf(t),H=.034,co=Math.cos(ya||0),si=Math.sin(ya||0),q=(a,b)=>{const d=b*H*Math.cos(tl);return[ND_BX[k]-(u+a*wd/2*co-d*si),ND_T+h+b*H*Math.sin(tl),ND_BZ+w+a*wd/2*si+d*co];},u0=(i%2)/2+.004,u1=u0+.5-.008,v1=1-Math.floor(i/2)*CH/512-.004,v0=v1-CH/512+.008,A=[q(-1,0),q(1,0),q(1,1),q(-1,1)],T=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];for(const j of[0,1,2,0,2,3]){P.push(...A[j]);U.push(...T[j]);N.push(0,.85,-.53);C.push(1,1,1);}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.add(new THREE.Mesh(G,warmMat({map:tex,gl:0})));}
const ndMenuTex=()=>canTex(512,512,(g,w,h)=>{g.fillStyle='#4a2016';g.fillRect(0,0,w,h);g.fillStyle='#f3e6c4';g.fillRect(12,12,w-24,h-24);g.textBaseline='middle';yuSeal(g,60,50,50,45,'#b3261e');yuSeal(g,w-60,50,50,46,'#b3261e');g.textAlign='center';g.fillStyle='#8e1f22';g.font='700 36px Georgia, serif';g.fillText('Bowls',w/2,50);ND_MENU.forEach(([n,f,s,sa,b,t],i)=>{const y=98+i*41;g.textAlign='left';g.fillStyle='#2a1610';g.font='700 20px Georgia, serif';g.fillText(n,34,y);g.textAlign='right';g.fillText('£'+ndCost(s,t),w-34,y);g.textAlign='left';g.fillStyle='#7a5a44';g.font='500 14px Rubik, sans-serif';g.fillText(ndCap(ND_THK[f])+', '+ND_BR[b][0]+', '+[...t].map(c=>ND_N[c]).join(', '),34,y+18);});});
const ndCost=(s,t)=>(s==='l'?9:7)+t.length;
/* a hanging scroll: peaks in cloud, a river, somebody's seal */
const ndScroll=k=>canTex(192,384,(g,w,h)=>{const r=mulberry(k*71+3);g.fillStyle='#6a3a26';g.fillRect(0,0,w,h);g.fillStyle='#efe5cc';g.fillRect(14,26,w-28,h-52);g.save();g.beginPath();g.rect(14,26,w-28,h-52);g.clip();for(let q=0;q<5;q++){const y=h*(.34+q*.11),a=.16+q*.13;g.fillStyle='rgba(52,66,70,'+a.toFixed(2)+')';for(let i=0;i<3;i++){const x=20+r()*(w-40),W=16+r()*20,H=50+r()*80;g.beginPath();g.moveTo(x-W,y);g.bezierCurveTo(x-W*.9,y-H*.7,x-W*.5,y-H,x,y-H);g.bezierCurveTo(x+W*.6,y-H,x+W*.8,y-H*.6,x+W,y);g.fill();}const m=g.createLinearGradient(0,y-26,0,y+8);m.addColorStop(0,'rgba(239,229,204,0)');m.addColorStop(1,'rgba(239,229,204,1)');g.fillStyle=m;g.fillRect(14,y-26,w-28,36);}g.strokeStyle='rgba(52,66,70,.6)';g.lineWidth=2;for(let i=0;i<4;i++){g.beginPath();g.moveTo(30+i*8,h-58+i*7);g.lineTo(w-40-i*14,h-60+i*7);g.stroke();}g.restore();yuSeal(g,w-36,h-52,22,50+k,'#b3261e');});

function*ndInside(K,g){const b=new Room(),rn=mulberry(4417),ix=ND_IX,iz=ND_IZ,CH=ND_CH,T=ND_T,food=new GB(),WD=0x6a3a26,WL=0x8a5236,DK=0x3e2218,RD=0x7e2a20,PL=0xe6d6b2;
  /* flagstones; a ceiling of boards on beams */
  b.st(0);for(let i=0;i<20;i++)for(let j=0;j<16;j++){const s=12.4/20,q=10/16,x=-ix+i*s,z=-iz+j*q,c=new THREE.Color(0x7d7a72).multiplyScalar(.78+.30*rn());b.quad([x+.008,.03,z+q-.008],[x+s-.008,.03,z+q-.008],[x+s-.008,.03,z+.008],[x+.008,.03,z+.008],c);}b.quad([-ix,.026,iz],[ix,.026,iz],[ix,.026,-iz],[-ix,.026,-iz],0x3a3832);
  b.st(7);b.quad([-ix,CH,-iz],[ix,CH,-iz],[ix,CH,iz],[-ix,CH,iz],0x6e4630);for(const x of[-5.0,-2.4,.2,2.8,5.4])b.box(x-.10,CH-.24,-iz,x+.10,CH,iz,DK,true);b.box(-ix,CH-.40,-.30,ix,CH-.22,-.06,DK,true);yield;
  /* walls: timber to waist height, plaster over it; whitewash behind the pot, which has seen some steam */
  const dh=1.05,wall=(a,c)=>{const Q=(y0,y1,s,k)=>{b.st(s);b.quad([a[0],y0,a[1]],[c[0],y0,c[1]],[c[0],y1,c[1]],[a[0],y1,a[1]],k);};Q(0,dh,4,WD);Q(dh,CH,5,PL);};wall([-ix,-iz],[ix,-iz]);wall([-ix,iz],[-ix,-iz]);wall([ix,-iz],[ix,iz]);b.st(7);for(const q of[[-ix,-iz,ix,-iz+.035],[-ix,-iz,-ix+.035,iz],[ix-.035,-iz,ix,iz]])b.box(q[0],dh,q[1],q[2],dh+.055,q[3],DK,true);
  {const P_=(x0,x1,y0,y1)=>{if(x1-x0<.01||y1-y0<.01)return;for(const[p,q,s,k]of[[y0,Math.min(y1,dh),4,WD],[Math.max(y0,dh),y1,5,PL]])if(q>p){b.st(s);b.quad([x1,p,iz],[x0,p,iz],[x0,q,iz],[x1,q,iz],k);}},c=[-ix,ND_WIN[0][0],ND_WIN[0][1],ND_DOOR[0],ND_DOOR[1],ND_WIN[1][0],ND_WIN[1][1],ix];for(const i of[0,2,4,6])P_(c[i],c[i+1],0,2.72);P_(-ix,ix,2.72,CH);for(const[p,q,y0]of ND_WIN){P_(p,q,0,y0);b.st(7);b.box(p-.05,y0-.05,iz-.22,q+.05,y0+.01,iz+.04,WL,true);}}
  /* red posts where the beams come down */b.st(7);for(const x of[-ix+.12,ix-.12])for(const z of[-iz+.12,-.18,iz-.12])b.tube([x,0,z],[x,CH,z],.11,.10,12,RD);yield;
  /* the counter: panels with a carved square in each, a ledge to eat at, a timber top for the dough and stone for the bowls */
  b.st(4);b.box(-ix,0,-1.33,1.86,T-.04,-.42,WD);b.st(7);b.box(-ix,0,-.42,1.88,.10,-.395,DK);for(let i=0;i<9;i++){const x=-5.75+i*.90;b.box(x-.36,.18,-.42,x+.36,.80,-.405,RD);b.box(x-.31,.23,-.405,x+.31,.75,-.398,0x96382a);for(const s of[.20,.10])for(const[p,q,u,v]of[[-s,-s,s,-s+.018],[-s,s-.018,s,s],[-s,-s,-s+.018,s],[s-.018,-s,s,s]])b.box(x+p*1.2,.49+q,-.398,x+u*1.2,.49+v,-.388,0xb08a3a);}
  b.box(-ix,T-.04,-.47,1.90,1.09,-.41,DK);b.box(-ix,1.09,-.60,1.95,1.13,-.14,WL,true);for(const x of[-5.6,-3.8,-2.0,-.2,1.6])b.box(x-.03,.82,-.42,x+.03,1.09,-.20,DK,true);b.box(1.86,0,-1.33,1.94,1.09,-.41,DK);b.shade(-2.1,-.9,8.6,2.1,.55);b.solids.push([-6.4,1.95,-1.35,-.24]);
  b.box(-ix,T-.04,-1.36,-2.42,T,-.45,0xb08256,true);b.st(5);b.box(-2.42,T-.04,-1.36,1.90,T,-.45,0x8c8a82,true);
  const at=(k,u,w)=>[ND_BX[k]-u,ND_BZ+w];
  yield;/* the dough boards: chalk lines for how wide to pull, dough in its box, a bowl of flour, a bin for what went wrong */
  for(const k of'AB'){const X=(u0,h0,w0,u1,h1,w1,c,o)=>{const[x0,z0]=at(k,u1,w0),[x1,z1]=at(k,u0,w1);b.box(x0,T+h0,z0,x1,T+h1,z1,c,o);};b.st(7);X(-.72,0,.205,.72,.012,.505,0xa87850,true);b.st(0);for(const s of[-1,1]){X(s*.515-.055,.0122,.205,s*.515+.055,.0126,.505,0x9cb080,true);for(const e of[-.055,.055])X(s*.515+e-.004,.0124,.205,s*.515+e+.004,.0132,.505,0xb8321e,true);}
    const[x,z]=at(k,-.575,.125);b.st(7);b.box(x-.105,T,z-.066,x+.105,T+.010,z+.066,WL,true);for(const s of[-1,1]){b.box(x+s*.102-.005,T,z-.066,x+s*.102+.005,T+.045,z+.066,WL,true);b.box(x-.105,T,z+s*.062-.005,x+.105,T+.045,z+s*.062+.005,WL,true);}for(let i=0;i<3;i++)food.geo(new THREE.SphereGeometry(1,16,10,0,6.2832,0,1.7),(C,q,Y)=>C.setRGB(.965,.92,.80).multiplyScalar(.80+.2*clamp((Y-T)/.05,0,1)),new THREE.Matrix4().makeScale(.031,.034,.046).setPosition(x-.064+i*.064,T+.016,z));
    const[u,v]=at(k,.61,.06);b.st(9);b.tube([u,T,v],[u,T+.05,v],.05,.058,16,0x3a3c40);b.tube([u,T+.012,v],[u,T+.014,v],.048,.048,16,0x141416,true);
    const[p,q]=at(k,.28,.72);b.st(5);b.tube([p,T,q],[p,T+.065,q],.07,.125,20,0x3f6a64);food.geo(new THREE.SphereGeometry(1,18,8,0,6.2832,0,1.57),0xf8f3e6,new THREE.Matrix4().makeScale(.114,.034,.114).setPosition(p,T+.056,q));b.st(7);{const[c,d]=at(k,-.14,.74);b.tube([c-.19,T+.026,d],[c+.19,T+.026,d],.026,.026,12,0xb98450);for(const s of[-1,1])b.tube([c+s*.19,T+.026,d],[c+s*.25,T+.026,d],.013,.011,8,0x8a5a34,true);}
    const fq=mulberry(k.charCodeAt(0));for(let i=0;i<110;i++){const[x,z]=at(k,(fq()-.5)*1.3,.215+fq()*.28),q=.001+fq()*.003,w=.001+fq()*.0025;food.quad([x-q,T+.0135,z+w],[x+q,T+.0135,z+w*.6],[x+q*.8,T+.0135,z-w],[x-q*.7,T+.0135,z-w*.8],0xfaf6ee);}yield;}
  /* the bowls' end: a tray of tubs, three broths, three sauces, bowls in two sizes, somewhere to stand a basket */
  for(const k of'CD'){const q0=(u,w)=>at(k,u,w);{const[x,z]=q0(.10,.755);b.st(7);b.box(x-.655,T,z-.195,x+.655,T+.020,z+.195,0x5a2418,true);}
    for(const[t,u,w]of ND_TUBS){yield;const[x,z]=q0(u,w),q=mulberry(t.charCodeAt(0));if(t==='c'||t==='z'){b.st(5);b.tube([x,T+.018,z],[x,T+.060,z],.060,.084,20,t==='c'?0x2f4a52:0xd8c8a0);food.tube([x,T+.046,z],[x,T+.050,z],.074,.074,20,t==='c'?0x9a1c0a:0xc8b074,true);if(t==='c')for(let i=0;i<34;i++){const a=q()*6.28,d=Math.sqrt(q())*.066;food.cbox(x+Math.cos(a)*d,T+.051,z+Math.sin(a)*d,.004+q()*.004,.0016,.003,q()<.3?0xf0c468:0xd03a1c,true);}else for(let i=0;i<26;i++){const a=q()*6.28,d=Math.sqrt(q())*.056;ndPiece(food,t,x+Math.cos(a)*d,T+.0505+q()*.003,z+Math.sin(a)*d,q()*6.28,q());}continue;}
      b.st(5);const G=0x4f7a72;for(const[a,c,d,e]of[[-.094,.094,-.076,-.069],[-.094,.094,.069,.076],[-.094,-.087,-.076,.076],[.087,.094,-.076,.076]])b.box(x+a,T+.018,z+d,x+c,T+.052,z+e,G,true);b.box(x-.09,T+.019,z-.072,x+.09,T+.024,z+.072,0x2f4a48,true);if(t==='e'){for(let i=0;i<6;i++)ndPiece(food,t,x-.056+(i%3)*.056,T+.022,z-.034+Math.floor(i/3)*.066,(q()-.5)*.5,q());}else{const n=t==='g'?12:t==='s'?20:t==='o'?24:16;for(let i=0;i<n;i++)ndPiece(food,t,x+(q()-.5)*.135,T+.025+i/n*.020*(1.2-Math.abs(q()-.5)),z+(q()-.5)*.10,q()*6.28,q());}}
    for(const t in ND_BRO){const[x,z]=q0(...ND_BRO[t]);b.st(5);b.tube([x,T,z],[x,T+.095,z],.074,.088,24,{c:0xd8c8a0,r:0x8e2a1c,d:0x33302c}[t]);b.tube([x,T+.094,z],[x,T+.100,z],.091,.091,24,0x6a3a26);const m=new THREE.Mesh(ndDisc,ndSoupM());m.scale.set(.084,1,.084);m.position.set(x,T+.1012,z);const U=m.material.uniforms;U.uC.value.setRGB(...ND_BR[t][1]);U.uO.value=t==='r'?.75:.45;U.uS.value=t.charCodeAt(0);g.add(m);(K.pots=K.pots||[]).push([x,T+.10,z]);}
    for(const t in ND_BASE){const[x,z]=q0(...ND_BASE[t]);b.st(5);b.tube([x,T,z],[x,T+.045,z],.040,.049,18,0xd8c8a0);food.tube([x,T+.036,z],[x,T+.040,z],.044,.044,18,new THREE.Color(...ND_SA[t][1]),true);b.tube([x,T+.044,z],[x,T+.048,z],.050,.050,18,0x5a2418);food.geo(new THREE.TorusGeometry(.020,.0028,5,16,4.4),new THREE.Color(...ND_SA[t][1]).multiplyScalar(1.25),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(x,T+.0405,z));}
    {const[x,z]=q0(...ND_REST);b.st(7);b.geo(new THREE.TorusGeometry(.0905,.0065,8,30).rotateX(Math.PI/2),0x8a5a34,new THREE.Matrix4().setPosition(x,T+.105,z));for(let i=0;i<3;i++){const a=i*2.094+.5;b.tube([x+Math.cos(a)*.102,T,z+Math.sin(a)*.102],[x+Math.cos(a)*.092,T+.105,z+Math.sin(a)*.092],.006,.006,6,0x6a4028);}b.st(5);b.tube([x,T,z],[x,T+.008,z],.095,.105,20,0x4f7a72);b.tube([x,T+.008,z],[x,T+.0085,z],.096,.096,20,0x3a5a56,true);}
    {const[x,z]=q0(...ND_BIN);b.st(9);b.tube([x,T,z],[x,T+.05,z],.044,.052,16,0x3a3c40);b.tube([x,T+.012,z],[x,T+.014,z],.042,.042,16,0x141416,true);}
    /* a cloth mat where the bowl goes */{const[x,z]=q0(...ND_MAT);b.st(0);b.box(x-.155,T,z-.145,x+.155,T+.002,z+.145,0x9a3a2a,true);b.box(x-.140,T+.002,z-.130,x+.140,T+.0025,z+.130,0xd8c08a,true);}
    for(const s of'sl'){const[u,w]=ND_BOWLS[s],[x,z]=q0(u,w);for(let i=0;i<3;i++){const m=new THREE.Mesh(ndGeo('b'+s),wkShine());m.position.set(x,T+i*(s==='s'?.022:.024),z);g.add(m);}}}
  ndLabels(K,g);yield;
  /* a till that's a drawer and a slate, a jar of chopsticks and spoons, a bell */
  b.at(1.28,T,-.92,0).st(7);b.box(-.17,0,-.14,.17,.11,.14,0x6e3a26);b.st(9);b.box(-.06,.05,-.146,.06,.07,-.14,0xb08a3a,true);b.m=null;b.st(5);b.tube([1.60,T,-.62],[1.60,T+.13,-.62],.045,.052,14,0x3f6a64);b.st(0);for(let i=0;i<9;i++)b.tube([1.60+Math.cos(i*2.1)*.02,T+.05,-.62+Math.sin(i*2.1)*.02],[1.60+Math.cos(i*2.1)*.045,T+.27+.02*(i%3),-.62+Math.sin(i*2.1)*.045],.0032,.0045,5,i%3?0x7a2a1c:0xc49a58,true);b.st(9);b.tube([1.72,T,-1.02],[1.72,T+.012,-1.02],.05,.05,18,0x2a2c30,true);b.ball(1.72,T+.018,-1.02,.042,0xd8b45a,.034);
  for(const x of[-5.5,-3.1,-.7,1.5]){b.tube([x,1.96,-.55],[x,CH,-.55],.007,.007,5,0x3a2a20);}b.st(7);b.tube([-6.0,1.96,-.55],[1.75,1.96,-.55],.016,.016,8,0x8a5a34);
  /* pots of chopsticks and chilli along the ledge */for(const x of[-4.35,-2.35,-.35,.47]){b.st(5);b.tube([x+.40,1.13,-.50],[x+.40,1.19,-.50],.03,.034,10,0x9a2a20);b.st(0);for(let i=0;i<5;i++)b.tube([x+.40,1.15,-.50],[x+.40+Math.cos(i*1.3)*.03,1.33,-.50+Math.sin(i*1.3)*.02],.003,.004,4,0xb58c48,true);}
  yield;
  /* the stove: brick, a fire in its mouth, the noodle pot let into it, two broths that have been on since four */
  {const x0=-4.62,x1=-.95,z0=-iz,z1=ND_PZ,Y=ND_PY;b.st(8);b.box(x0,0,z0,x1,Y-.07,z1,0x8a5a48);b.st(5);b.box(x0-.05,Y-.07,z0,x1+.05,Y,z1+.03,0x6e6a62,true);b.solids.push([x0-.05,x1+.05,z0,z1+.02]);b.shade((x0+x1)/2,-4.3,4.6,2.3,.55);
   for(const x of[ND_PX,-1.55]){b.st(0);b.box(x-.24,.10,z1-.01,x+.24,.46,z1+.004,0x140c08);b.st(6);for(let i=0;i<12;i++){const h=.05+.11*rn(),u=x-.19+rn()*.38;b.tri([u-.035,.13,z1+.006],[u+.035,.13,z1+.006],[u,.13+h,z1+.006],i%3?0xff8a2a:0xffc860);}b.st(7);for(let i=0;i<3;i++)b.tube([x-.16+i*.15,.13,z1-.1],[x-.13+i*.13,.12,z1+.16],.035,.032,7,0x4a2e1e,true);b.st(9);b.box(x-.28,.46,z1-.01,x+.28,.50,z1+.02,0x2a2826);}
   /* the pot's collar and lining */const[pu,pw,R]=ND_POT,px=ND_PX+pu,pz=ND_PZ-pw;const ring=(r0,r1,y0,y1,c,s)=>{b.st(s);b.geo(new THREE.LatheGeometry([[r0,y0],[r1,y0],[r1,y1],[r0,y1],[r0,y0]].map(q=>new THREE.Vector2(...q)),40),c,new THREE.Matrix4().setPosition(px,Y,pz));};ring(R,R+.045,0,.085,0x9a6a3c,7);ring(R-.012,R,-.10,.088,0x4a4c50,9);b.st(9);b.tube([px,Y-.06,pz],[px,Y-.055,pz],R,R,40,0x2c3034,true);
   K.wat=new THREE.Mesh(ndDisc,ndWaterM());K.wat.scale.set(R-.012,1,R-.012);K.wat.position.set(px,Y+.045,pz);K.wat.renderOrder=3;g.add(K.wat);
   for(const[x,z,r,c]of[[-2.32,-4.45,.27,'d'],[-1.55,-4.45,.29,'c']]){b.st(9);b.tube([x,Y,z],[x,Y+.36,z],r,r*1.04,26,0x55585c);b.tube([x,Y+.36,z],[x,Y+.375,z],r*1.08,r*1.08,26,0x6a6e72,true);for(const s of[-1,1])b.tube([x+s*r,Y+.26,z],[x+s*(r+.06),Y+.29,z],.014,.014,6,0x3a3c40);const m=new THREE.Mesh(ndDisc,ndSoupM());m.scale.set(r*.98,1,r*.98);m.position.set(x,Y+.379,z);m.material.uniforms.uC.value.setRGB(...ND_BR[c][1]);g.add(m);K.pots.push([x,Y+.38,z]);b.st(9);b.tube([x+.1,Y+.34,z],[x+.25,Y+.72,z+.12],.007,.007,6,0x9a9ea2);}
   /* the hood over it all, going up to the vent */b.st(7);const h0=2.02,hz1=-3.72;b.quad([x0,h0,hz1],[x1,h0,hz1],[x1-.5,CH,-4.4],[x0+.5,CH,-4.4],0x5a3626);b.quad([x0,h0,z0],[x0,h0,hz1],[x0+.5,CH,-4.4],[x0+.5,CH,z0],0x5a3626);b.quad([x1,h0,hz1],[x1,h0,z0],[x1-.5,CH,z0],[x1-.5,CH,-4.4],0x5a3626);b.box(x0-.03,h0-.09,hz1-.05,x1+.03,h0+.02,hz1+.03,DK,true);
   /* spare baskets on hooks along it */for(const x of[-4.3,-2.5]){const m=new THREE.Mesh(ndGeo('basket'),wkMat());m.position.set(x,1.72,-3.70);m.rotation.set(Math.PI/2-.1,0,.2);g.add(m);}}
  yield;
  /* sacks of flour, shelves of bowls and jars, chillies and garlic on strings */
  for(const[x,z,s]of[[-5.75,-4.55,1],[-5.25,-4.65,.92]]){b.st(5);b.geo(new THREE.SphereGeometry(1,14,10),(C,X,Y)=>C.set(0xd8c9a4).multiplyScalar(.75+.25*clamp(Y/.7,0,1)),new THREE.Matrix4().makeScale(.27*s,.37*s,.25*s).setPosition(x,.36*s,z));b.tube([x,.66*s,z],[x,.78*s,z],.08,.13,12,0xc8b78e);}b.solids.push([-6.1,-4.9,-5,-4.3]);b.shade(-5.5,-4.6,1.5,1.0,.5);
  b.st(7);for(const y of[1.42,1.86])b.box(-6.1,y,-iz,-4.8,y+.04,-4.72,WL,true);for(const y of[1.46,1.90])for(let x=-5.98;x<-4.9;x+=.21){b.st(5);if(rn()<.55)for(let i=0;i<4;i++)b.tube([x,y+i*.024,-4.86],[x,y+.045+i*.024,-4.86],.045,.085,12,i%2?0xe9e2cc:0x24485c);else{b.tube([x,y,-4.86],[x,y+.20,-4.86],.06,.075,12,_p(rn,[0x4f7a72,0x9a6a48,0x33302c]));b.tube([x,y+.20,-4.86],[x,y+.235,-4.86],.05,.035,10,0xb03a24,true);}}
  b.st(7);b.box(.22,.84,-iz,1.90,.90,-4.48,WL,true);b.box(.22,1.52,-iz,1.90,1.56,-4.60,WL,true);for(const x of[.26,1.86])b.box(x-.04,0,-iz,x+.04,1.95,-4.52,DK,true);b.solids.push([.18,1.94,-iz,-4.46]);b.shade(1.05,-4.6,2.2,1.1,.5);b.st(0);for(let i=0;i<5;i++)b.box(.40,.30+i*.03,-4.85,.90,.328+i*.03,-4.62,i%2?0x9a2a20:0xb8402e,true);
  picMesh(g,canTex(384,84,(c,w,h)=>{c.fillStyle='#26150f';c.fillRect(0,0,w,h);c.fillStyle='#f0cf80';c.font='700 34px Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.fillText('Out on the bike',w/2,h/2+2);}),1.28,.28,1.06,1.74,-4.70);
  for(let k=0;k<5;k++){const x=-ix+.16,z=-2.0-k*.36;b.st(0);for(let q=0;q<10;q++)b.ball(x+.04*Math.sin(q*2),2.62-q*.055,z+.04*Math.cos(q*2.4),k%2?.034:.026,k%2?0xe8dcc8:0xb8281a);b.tube([x,2.6,z],[x,CH,z],.006,.006,4,0xb08a5a);}
  yield;
  /* tables of dark wood with stools round them; stools along the counter */
  const stool=(x,z,h)=>{b.at(x,0,z,0).st(7);for(const e of[-1,1])for(const f of[-1,1])b.tube([e*.15,.03,f*.15],[e*.105,h-.04,f*.105],.017,.019,6,DK);if(h>.6)for(const e of[-1,1]){b.box(-.14,.26,e*.135-.012,.14,.285,e*.135+.012,DK,true);}b.tube([0,h-.045,0],[0,h,0],.165,.175,18,RD,true);b.shade(0,0,.62,.62,.42);b.m=null;};
  const table=(x,z)=>{b.at(x,0,z,0).st(7);for(const e of[-1,1])for(const f of[-1,1])b.box(e*.33-.03,0,f*.33-.03,e*.33+.03,.70,f*.33+.03,DK);b.box(-.40,.62,-.40,.40,.70,.40,WD);b.box(-.44,.70,-.44,.44,.745,.44,WL,true);b.st(5);b.tube([.0,.745,-.29],[.0,.81,-.29],.032,.038,10,0x9a2a20);b.st(0);for(let i=0;i<5;i++)b.tube([0,.76,-.29],[Math.cos(i*1.3)*.03,.96,-.29+Math.sin(i*1.3)*.02],.003,.004,4,0xb58c48,true);b.shade(0,0,1.6,1.6,.5);b.m=null;b.solid(x,z,.42,.42);};
  for(const[x,z,s]of ND_TB){table(x,z);stool(x+s*.74,z,.475);stool(x-s*.74,z,.475);b.seat(x-s*.74,z,-s*Math.PI/2,.475,true);}
  table(4.80,-2.75);stool(4.80,-2.0,.475);stool(4.80,-3.5,.475);b.people.push(look(rn,{kind:'coat',top:0x4a5a5a,hair:0xc9c4bd,skin:.3,x:4.80,z:-2.02,yaw:0,pose:10}),look(rn,{kind:'casual',top:0x7a4a3a,hair:0x1a1614,skin:.35,x:4.80,z:-3.48,yaw:Math.PI,pose:10}));
  for(const x of ND_STL)stool(x,ND_STZ,.735);for(const x of[-2.35,-3.35,-4.6,-5.5]){stool(x,ND_STZ,.735);b.seat(x,ND_STZ,0,.735,true);}
  yield;
  /* pictures, the slate and the menu; lanterns over everything */
  const frame=(tex,w,h,x,y,z,ry)=>wkBoard(b,g,tex,w,h,x,y,z,ry,DK);frame(ndMenuTex(),1.30,1.30,3.35,1.90,-iz+.06,0);K.best=canTex(420,300,()=>{});K.clock=canTex(420,260,()=>{});frame(K.best,.94,.67,ix-.06,1.95,1.75,-Math.PI/2);frame(K.clock,.90,.56,-.30,2.62,-4.38+.0,0);
  for(const[k,x,z,ry]of[[1,-ix+.05,1.1,Math.PI/2],[2,-ix+.05,3.6,Math.PI/2],[3,ix-.05,-1.4,-Math.PI/2],[4,ix-.05,3.55,-Math.PI/2],[5,4.75,-iz+.05,0]]){picMesh(g,ndScroll(k),.55,1.10,x,1.98,z,ry);b.at(x,0,z,ry).st(7);for(const y of[1.42,2.54])b.tube([-.31,y,.01],[.31,y,.01],.018,.018,8,DK,true);b.m=null;}
  const lan=(x,z,y,s,c)=>{b.st(6);const c0=new THREE.Color(c||0xd8402a);b.geo(new THREE.SphereGeometry(1,16,10),(C,X,Y,Z)=>{const a=Math.atan2(Z-z,X-x),t=(Y-y)/(s*.62);C.copy(c0).multiplyScalar((.72+.28*Math.abs(Math.cos(a*8)))*(1.12-.35*t*t));C.g+=.10*(1-t*t);},new THREE.Matrix4().makeScale(s,s*.78,s).setPosition(x,y,z));b.st(9);for(const e of[-1,1])b.tube([x,y+e*s*.72,z],[x,y+e*s*.86,z],s*.40,s*.40,12,0x9a7a2a,true);b.tube([x,y+s*.8,z],[x,CH,z],.007,.007,4,0x2a1a14);b.st(0);b.tube([x,y-s*.86,z],[x,y-s*1.6,z],.010,.022,6,0xc89a3a);};
  for(const[x,z]of[...ND_TB,[4.80,-2.75]])lan(x,z,2.35,.20);for(const x of[-5.1,-3.32,-1.52,.20])lan(x,.10,2.55,.17,0xe07a2a);lan(3.0,3.9,2.6,.24);
  b.plant(5.75,4.55,1.0,rn);b.plant(-5.75,4.55,.8,rn);
  yield;
  const mat=K.mat=roomMat({amb:0x64594c,lamp:0xffcf96,lamps:[[-5.1,2.3,-.75,.46],[-3.3,2.3,-.75,.46],[-1.5,2.3,-.75,.50],[.3,2.3,-.75,.52],[-4.2,2.1,2.5,.60],[-1.35,2.1,2.9,.60],[4.7,2.1,.2,.60],[4.7,2.1,-2.7,.58],[2.9,2.6,3.6,.6],[ND_PX+.6,1.7,-3.3,.75]]});K.fireL=mat.uniforms.uL.value[9];
  const built=b.build();yield;g.add(new THREE.Mesh(built,mat));{const G=food.build();G.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(food.k*2),2));g.add(new THREE.Mesh(G,ndTopM()));}yield;
  {const p=[],uv=[],idx=[];b.sh.forEach(([x,z,w,d],k)=>{const y=.046+k*.0004;p.push(x-w/2,y,z+d/2,x+w/2,y,z+d/2,x+w/2,y,z-d/2,x-w/2,y,z-d/2);uv.push(0,0,1,0,1,1,0,1);const q=k*4;idx.push(q,q+1,q+2,q,q+2,q+3);});const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(idx);const m=new THREE.Mesh(G,roomShade);m.renderOrder=1;g.add(m);}
  /* three baskets in the pot, for as long as nobody's using them */K.eb=[1,2,3].map(i=>{const m=new THREE.Mesh(ndGeo('basket'),wkMat());m.position.set(ND_PX+ND_SL[i][0],ND_PY+.085,ND_PZ-ND_SL[i][1]);g.add(m);return m;});
  standing(b.people,g,true);yield;for(let k=0;k<8;k++){ndRope(k);if(k>2)ndHeap(k);yield;}
  K.crowd={};for(const k of['casual','coat','hood']){K.crowd[k]=crowd(BODY[k],pplInMat,8);g.add(K.crowd[k]);}K.cookM=crowd(BODY.staff,pplInMat,1);g.add(K.cookM);K.board();K.ready=true;return b.solids;}
/* water at a rolling boil: you see through it, just */
const ndWaterM=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:FX.time,uN:FX.night},vertexShader:'varying vec3 vW;varying vec2 vU;void main(){vU=position.xz;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float uT,uN;varying vec3 vW;varying vec2 vU;${GLSL_NOISE}
  void main(){vec3 V=normalize(cameraPosition-vW);float b=0.,e=0.;vec2 w=vU+.05*vec2(vn(vU*5.+uT*.8),vn(vU*5.+7.-uT*.7));for(int k=0;k<3;k++){float z=4.+float(k)*3.1,t=uT*(1.1+float(k)*.3);vec2 q=(k==1?w.yx:w)*z+float(k)*3.7,i=floor(q),f=fract(q)-.5;float h=h21(i+float(k)*7.),l=fract(t+h*5.),g=step(.45,h21(i+floor(t+h*5.)*1.7+float(k))),R=.08+.30*l;float d=length(f-(vec2(h21(i+1.),h21(i+2.))-.5)*.35),on=g*smoothstep(1.,.6,l)*smoothstep(.0,.2,l);b=max(b,smoothstep(R,R*.5,d)*on);e=max(e,smoothstep(.07,.01,abs(d-R*.9))*on);}
   float n=vn(vU*4.+vec2(uT*.9,-uT*.7))*.6+vn(vU*9.-uT*1.3)*.4;vec3 c=mix(vec3(.58,.56,.46),vec3(.88,.86,.76),smoothstep(.25,.8,n)*.75+b*.25);c+=e*vec3(.10,.10,.09);vec3 N=normalize(vec3(.5*(n-.5),1.,.5*(vn(vU*7.-uT)-.5)));c+=pow(max(0.,dot(N,normalize(normalize(vec3(.35,1.,.25))+V))),50.)*.4;gl_FragColor=vec4(c*mix(1.,.92,uN),.42+.18*b+.10*e+.20*n);}`});
/* put it up. This waits its turn behind everything js/yutown.js does, which dresses up every building it finds in the list of them */
if(NDW)yuLater(function*(){const K=NDK,x=NDW.x,z=NDW.z,y=NDW.y,g=new THREE.Group();K.s={x,z,y,ox:0,oz:1};g.position.set(x,y,z);scene.add(g);K.g=g;yield*ndOutside(K,g);const inner=new THREE.Group();g.add(inner);inner.visible=false;K.inner=inner;
  const hx=ND_HX,hz=ND_HZ,RE=[[-hx,hx,-hz,-hz+.32],[-hx,-hx+.32,-hz,hz],[hx-.32,hx,-hz,hz],[-hx,ND_DOOR[0],hz-.32,hz],[ND_DOOR[1],hx,hz-.32,hz]];for(const[a,b,c,d]of RE)addRect(x+(a+b)/2,z+(c+d)/2,(b-a)/2,(d-c)/2,0);for(const u of[-6.2,-3.1,0,2.15,3.85,6.2])addCirc(x+u,z+hz+1.75,.16);for(const u of[-4.6,-1.7])addCirc(x+u,z+hz+1.0,.34);addRect(x+5.1,z+hz+.62,.72,.3,0);addRect(x-hx-.42,z-2.4,.34,1.2,0);
  addRoof(x,z+1,hx+.5,hz+1.7,0);YUDECK.push({x0:x-hx-.5,x1:x+hx+.5,z0:z-hz-.5,z1:z+hz+2.3,y:y-.015},{x0:x+ND_DOOR[0]-.3,x1:x+ND_DOOR[1]+.3,z0:z+hz+2.3,z1:z+hz+2.75,y:y-.13});
  for(const o of g.children)if(o.geometry&&o.geometry.seats)for(const s of o.geometry.seats)SEATS.push({open:true,x:x+s[0],y:y+s[1]-.475,z:z+s[2],yaw:s[3]});
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(15,8),poolMat);m.rotation.x=-Math.PI/2;m.position.set(0,.07,hz+2.4);m.renderOrder=2;g.add(m);POOLS.add(m);}
  const sh=K.sh={type:'noodlebar',name:'The Long Answer',loc:{name:'Lanshu',type:'shop'},x,z,y,ox:0,oz:1,hw:hx,hd:hz,g,inner,farW:K.farW,rx:1,rz:0,rects:RE,fx:x+3,fz:z+hz+1.2,K};SHELLS.push(sh);g.updateMatrixWorld(true);K.job=shiftJob('noodle');
  sh.room=soon({land:'yunhai',x,z,must:170},function*(){const L=yield*ndInside(K,inner);for(const q of L){sh.rects.push(q);shellSolid(sh,q);}});});
PACK_OFF.push('noodlebar');ROOM_LOOP.noodlebar=['cafe-room',.7];

/* ---------- the kitchen at work ---------- */
CARRY.nb={w:.15,y:1.16};CARRY.nk={w:.12,y:1.15};CARRY.nt={w:.17,y:1.16};CARRY.nc={w:.13,y:1.16};
const ndOn=()=>SHF.on&&SHF.on.job===NDK.job?SHF.on:null,ndAt=pl=>{for(const it of NDK.objs.values())if(it.pl===pl)return it;return null;};
const ndMine=()=>{const S=ndOn();if(!S)return null;for(const it of NDK.objs.values())if(it.pl==='h'&&it.hold===S.slot)return it;return null;},ndFreeAt=s=>[...s].filter(c=>!ndAt(c)&&!('123'.includes(c)&&ndAt(ND_UP[c])));
const ndTk=i=>{const S=wkShift(NDK);return S&&i<90&&i<S.born.length?shiftTicket(S,i):null;};
function ndTouch(it,o){const S=ndOn();if(!S)return;if(o&&o.pl&&o.pl!==it.pl&&o.since===undefined)o.since=S.t;wkTouch(NDK,it,o);}
/* the oldest ticket that still wants noodles (or, bowl: a bowl) */
function ndNext(bowl){const L=[...NDK.objs.values()].filter(i=>i.pl!=='x'),used=new Set(L.filter(i=>bowl?i.sz:!i.sz||i.k>=0).map(i=>i.tk));return openTickets().find(T=>!used.has(T.i))||null;}
const ndSay=l=>toast('Hanlo',l);
const ND_SND={'noodle-slap':['pizza-dough',.7],'noodle-snap':['bolt-snap',.35],'noodle-drop':['gelato-plop',.8],'noodle-shake':['bath-splash',.28],'broth-pour':['bath-splash',.20],'bowl-down':['cup-saucer',.55],'noodle-top':['pizza-sprinkle',.40],'cloth-tie':['curtain',.45]};
function ndSnd(n,v,cool){if(SFX[n])sfx(n,v,cool);else{const q=ND_SND[n];if(SFX[q[0]])sfx(q[0],v*q[1],cool);else sfx('step-wood',v*.5,cool);}}

/* ---- hands ----
   How high whatever's on the counter stands at u,w. Hands and sleeves go over it all, never through: they're lifted clear of what's under the
   fingers and all the way back up the arm, and come down again slowly */
function ndHigh(k,u,w){let h=0;const up=v=>{if(v>h)h=v;},near=(p,r)=>Math.hypot(u-p[0],w-p[1])<r;
  if(k==='A'||k==='B'){if(Math.abs(u+.575)<.115&&Math.abs(w-.125)<.075)up(.062);if(near([.61,.06],.066))up(.054);if(near([.28,.72],.135))up(.10);if(Math.abs(u+.14)<.26&&Math.abs(w-.74)<.04)up(.056);if(Math.abs(u)<.72&&w>.20&&w<.51)up(.013);return h;}
  if(Math.abs(u-.10)<.665&&w>.555&&w<.955)up(.066);for(const t in ND_BRO)if(near(ND_BRO[t],.10))up(.108);for(const t in ND_BASE)if(near(ND_BASE[t],.056))up(.052);if(near(ND_REST,.105))up(.118);if(near(ND_BIN,.056))up(.054);if(near(ND_BOWLS.s,.105))up(.122);if(near(ND_BOWLS.l,.134))up(.142);
  const b=ndAt(k);if(b&&near(ND_MAT,ND_SZ[b.sz].R+.008))up(ND_SZ[b.sz].h+(b.k>=0?.016:.004));const c=ndAt(k.toLowerCase());if(c&&near(ND_REST,.115))up(.170);return h;}
function ndOver(W,H,put){put();for(const s of['r','l']){const q=H[s],sx=s==='r'?.27:-.27,L=W.up_||(W.up_={}),g=H[s+'g'],tip=g?g.p:q;let y=ndHigh(W.id,tip[0],tip[2])+(g?.022:.014);const dx=sx-tip[0],dz=-.37-tip[2],l=Math.hypot(dx,dz)||1;for(let d=.04;d<Math.min(l,.62);d+=.045){const need=ndHigh(W.id,tip[0]+dx/l*d,tip[2]+dz/l*d);if(need)y=Math.max(y,need+(d<.10?.034:.050)-d*.16);}
    y=Math.max(y,tip[1]);L[s]=L[s]===undefined?y:lerp(L[s],y,y>L[s]?.55:.22);const up=Math.max(0,L[s]-tip[1]);tip[1]+=up;if(s==='r')W.lift=up;}}
/* whatever's in your right hand: a mesh in the world, at u,h,w over the bench */
const ND_TL={};
function ndTool(n,u,h,w,W,rx,ry,rz){const K=NDK;if(K.tool&&K.tool.name!==n)K.tool.visible=false;if(!n){K.tool=null;return;}let m=ND_TL[n];if(!m){m=ND_TL[n]=new THREE.Mesh(ndGeo(n),n[0]==='T'?ndTopM():n==='spoon'?wkShine():wkMat());m.name=n;m.frustumCulled=false;m.rotation.order='YXZ';scene.add(m);}K.tool=m;m.visible=true;m.position.set(...W.at(u,h,w));m.rotation.set(rx||0,W.sh.g.rotation.y+W.yaw+(ry||0),rz||0);return m;}
/* what's in the ladle or the spoon, and the string of it falling into the bowl */
function ndPour(W,on,col,u,h,w,h1,r){const K=NDK;if(!K.jet){K.jet=new THREE.Mesh(new THREE.CylinderGeometry(1,.72,1,10,1,true).translate(0,.5,0),new THREE.MeshBasicMaterial({color:0xffffff}));K.jet.frustumCulled=false;scene.add(K.jet);K.dish=new THREE.Mesh(ndDisc,ndSoupM());K.dish.frustumCulled=false;scene.add(K.dish);}
  K.jet.visible=on>1;K.dish.visible=on>0;if(!on)return;K.dish.material.uniforms.uC.value.setRGB(...col);K.dish.position.set(...W.at(u,h+(r>.02?.024:.0105),w));K.dish.scale.set(r,1,r);if(on>1){const t=FX.time.value;K.jet.material.color.setRGB(...col).multiplyScalar(1.15);K.jet.position.set(...W.at(u,h1,w+.012));K.jet.scale.set(.0052+.0010*Math.sin(t*31),Math.max(.01,h+.008-h1),.0052+.0010*Math.cos(t*27));}}

/* ---- the dough: pull, fold, pull ----
   W.L is half the length of the dough, W.h half the distance between your hands. Pulling makes L grow; bring your hands together again once it's
   been out far enough (between the chalk lines is right) and the ends are doubled over: twice the strands, half the length */
const ND_REACH=[.40,.46,.575,.66];
function ndDough(k){const S=ndOn();let it=ndAt(k);const c=.355,W=shiftWork({id:k,sh:NDK.sh,x:ND_BX[k],z:ND_BZ,yaw:Math.PI,y:ND_T,u:[-.72,.72],w:[-.02,.84],eye:[0,.70,-.32],look:[0,.02,.42],fov:60,reach:1.0,speed:1.05,cu:.12,cw:.34,L:.10,h:.10,wv:0,v:0,off:0,lt:0,
   down(){it=ndAt(k);const u=W.cu,w=W.cw;W.bin=Math.hypot(u-.61,w-.06)<.075?W.bin:0;
     if(Math.abs(u+.575)<.12&&Math.abs(w-.125)<.085){if(it){toast('There\'s one on the go already');return;}const T=ndNext();it=ndNew(NDK.tag+(NDK.n++%36).toString(36),T?T.i:90);it.pl=k;it.since=S.t;NDK.objs.set(it.id,it);ndTouch(it);W.L=.10;ndSnd('noodle-slap',.6);return;}
     if(Math.hypot(u-.61,w-.06)<.075){if(!it)return;if(!W.bin){W.bin=1;toast('Bin this one?','Click again if you\'re sure');return;}W.bin=0;ndTouch(it,{pl:'x'});it=null;sfx('step-grass',.6);return;}
     if(it&&w>.12&&w<.62){W.grab=true;W.pk=0;W.off=Math.abs(u)-W.h;W.side=u<0?-1:1;}},
   up(){if(W.grab){W.grab=false;turn();}},
   drag(dt,du,dw){it=ndAt(k);W.wv=Math.max(0,W.wv-dt*1.6);if(W.fold>0)W.fold=Math.max(0,W.fold-dt*3.6);if(!it){W.L=.10;W.h=.10;W.grab=false;return;}if(W.it!==it.id){W.it=it.id;W.L=Math.max(.10,it.k?.26:.10);W.h=W.L;}
     if(!W.held)W.grab=false;if(!W.grab){W.v=0;W.h=lerp(W.h,W.L,Math.min(1,dt*7));return;}
     /* your hands keep hold of the ends: if you took hold somewhere else, that's made up as you move */
     W.off=Math.abs(W.off)<.002?0:W.off-Math.sign(W.off)*Math.min(Math.abs(W.off),Math.abs(du)*.8);const h0=W.h;W.h=clamp(Math.abs(W.cu)-W.off,.07,.72);const v=(W.h-h0)/Math.max(dt,.008);W.v=lerp(W.v,v,Math.min(1,dt*14));
     if(W.h>W.L){const g=W.h-W.L;W.L=W.h;W.pk=Math.max(W.pk,W.L);W.sp=Math.max(W.sp||0,W.v);W.wv=Math.min(1,W.wv+g*2.2);
       /* too rough, or too far */const lim=2.9-.16*it.k,rough=it.k>1&&W.v>lim,far=W.L>ND_REACH[2]+.03;if((rough||far)&&(W.lt-=dt)<0){W.lt=.12;it.sn=Math.min(.85,it.sn+(far?.055+.35*(W.L-ND_REACH[2]):.045)*(S.res.size<2?.6:1));it.ev=Math.max(.2,it.ev-.03);ndSnd('noodle-snap',.7,.1);if(!W.said||S.t-W.said>5){W.said=S.t;toast(far?'Some have snapped':'Gently','Between the red lines is far enough'.slice(0,far?99:0)||'They snap if you jerk them');}ndTouch(it);}}
     else if(W.h<W.L*.66&&W.pk)turn();
     if((W.sT=(W.sT||0)-dt)<0&&Math.abs(W.v)>.25){W.sT=.42;ndSnd('noodle-slap',.16);}SHF.dirty=true;},
   hands(H){it=ndAt(k);ndOver(W,H,()=>{const u=W.cu,w=W.cw;if(it&&(W.grab||W.fold>0)){const y=W.y_=lerp(W.y_===undefined?.05:W.y_,W.grab?.125+W.sag*.72:.035,.35),r=.016;H.rg={p:[W.h+.012,y,c],ax:[-1,.10,.05],r,hi:.9};H.lg={p:[-W.h-.012,y,c],ax:[1,.10,.05],r,hi:.9};H.r=H.rg.p;H.l=H.lg.p;return;}
     W.y_=.035;const on=it&&w>.16&&w<.56&&u>-.45&&u<.72;H.r=u<-.40?[.30,.05,.22]:[on?Math.max(.05,Math.abs(u)):u,.034,w];H.l=u<-.40?[u,.05,w]:on?[-Math.max(.05,Math.abs(u)),.034,w]:[-.24,.03,.14];H.rt=H.lt=.45;});}});
  /* the hands are coming back together: did it go out far enough to double? */
  function turn(){if(!it)return;const L=W.L,pk=W.pk;W.pk=0;const sp=W.sp||0;W.sp=0;if(!pk||L<ND_REACH[0]){if(pk>.2&&L>.24){if(!W.sh_){W.sh_=1;toast('Wider than that','Out to the red lines, then bring your hands together');}}return;}
    if(it.k>=7){toast('That\'s 128','Any finer and it\'s hair. E: take them to the pot');W.L=Math.min(L,.52);return;}
    const q0=L<ND_REACH[1]?.55+.45*(L-ND_REACH[0])/(ND_REACH[1]-ND_REACH[0]):L>ND_REACH[2]?Math.max(.35,1-(L-ND_REACH[2])/.10*.6):1,gap=W.last?S.t-W.last:1.2,q1=gap<.42?.6:gap<2.8?1:Math.max(.72,1-(gap-2.8)*.05),q2=sp>2.6?.8:1;W.last=S.t;const q=q0*q1*q2;it.ev=clamp(lerp(it.ev,q,.34),.2,1);it.k++;W.L=L/2;W.h=Math.max(W.h,.07);W.off=Math.abs(W.cu)-W.h;W.wv=1;W.fold=1;ndSnd('noodle-slap',.75);wkTick(300+it.k*70,.05,.05+.03*q,'sine',500+it.k*90);ndTouch(it);}
  return W;}
function ndDoughHint(it,W){const T=it?ndTk(it.tk):ndNext(),take='  ·  E: Take them to the pot';if(!it)return T?'Click the box for a piece of dough  ·  '+ndCap(ND_THK[T.f])+' for '+T.who+': '+(1<<T.f)+' strands':'Nothing on the rail. You can pull some anyway';
  const n=1<<it.k,s=n===1?'One fat strand':n+' strands',w=T?T.f:6;if(W.grab)return s+(W.L>=ND_REACH[1]?W.h<W.L*.9||W.L>ND_REACH[2]?'  ·  Now bring your hands together':'  ·  That\'s wide enough. Hands together':'  ·  Pull out to the red lines');
  return it.k<w?s+(T?' of '+(1<<w):'')+'  ·  Hold, pull wide, hands together, pull wide again'+(it.k>3?take:''):it.k===w?s+(T?': '+ND_THK[w]+', as asked':'')+take:s+': finer than '+(T?T.who+' asked':'most')+take;}
function ndDoughUse(k){const it=ndAt(k);if(!it){leaveWork();return;}if(it.k<3){toast('That\'s still a rope','Fold it a few more times');return;}ndTouch(it,{pl:'h',hold:ndOn().slot});leaveWork();ndSnd('noodle-slap',.4);}

/* ---- the pot ---- */
function ndPotWork(){const S=ndOn(),near=(u,w,s,r)=>{let b=null,bd=r||.16;for(const c of s){const it=ndAt(c),q=ND_SL[ND_SL[c]?c:ND_UP[c]],d=Math.hypot(q[0]-u,q[1]-w);if(it&&d<bd){bd=d;b=it;}}return b;},slot=(u,w)=>ndFreeAt('123').sort((a,b)=>Math.hypot(ND_SL[a][0]-u,ND_SL[a][1]-w)-Math.hypot(ND_SL[b][0]-u,ND_SL[b][1]-w))[0];
  const W=shiftWork({id:'P',sh:NDK.sh,x:ND_PX,z:ND_PZ,yaw:0,y:ND_PY,back:.42,u:[-.42,.42],w:[.05,.80],eye:[.0,.80,-.34],look:[0,.02,.42],fov:54,cu:.0,cw:.22,reach:.95,near,
   leave(){const it=W.up1();if(it&&!W.took){const c=ndFreeAt('123')[0];if(c)ndTouch(it,{pl:c});}},
   up1(){return[...NDK.objs.values()].find(i=>'uvw'.includes(i.pl)&&i.hold===S.slot)||null;},
   down(){const h=ndMine(),up=W.up1();if(h){ndPotIn(W);return;}if(up){const c=slot(W.cu,W.cw);if(c){ndTouch(up,{pl:c,wet:1});ndSnd('noodle-drop',.5);}return;}
     const it=near(W.cu,W.cw,'123');if(it){const c=it.pl;ndTouch(it,{ck:Math.min(800,ndCook(it,S.t)),pl:ND_UP[c],hold:S.slot,wet:1});W.sk=0;ndSnd('noodle-shake',.6);}},
   drag(dt,du,dw){const it=W.up1();if(!it)return;const v=Math.abs(dw)+Math.abs(du)*.6;W.sk=lerp(W.sk||0,v/Math.max(dt,.008),.3);const was=it.wet;it.wet=Math.max(0,it.wet-dt*.05-v*1.15);if(v>.004){W.dr=(W.dr||0)+v;if(W.dr>.05){W.dr=0;const p=W.at(W.cu+(Math.random()-.5)*.09,.10,W.cw+(Math.random()-.5)*.09);wkPuff(p[0],p[1],p[2],{vx:(Math.random()-.5)*.3,vy:-.35,vz:(Math.random()-.5)*.3,s0:.018,s1:.028,op:.35*was,l:.35,c:0xeaf2f2});if(was>.12)ndSnd('noodle-shake',.45*was,.22);}}
     if(Math.floor(was*8)!==Math.floor(it.wet*8))ndTouch(it);},
   hands(H){const u=W.cu,w=W.cw,h=ndMine(),up=W.up1();if(h){H.rg={k:'pinch',p:[u+.075,.235,w-.04]};H.lg={k:'pinch',p:[u-.075,.235,w-.04]};H.r=H.rg.p;H.l=H.lg.p;return;}
     if(up){const j=Math.min(.03,(W.sk||0)*.012),s=Math.sin(FX.time.value*30)*j;W.hy=lerp(W.hy===undefined?.10:W.hy,.225,.25);H.rg={p:[u,W.hy+.066-.017+s,w-.33],ax:[0,.14,1],r:.013,hi:.9};H.r=H.rg.p;}else{W.hy=.10;const it=near(u,w,'123');if(it){const q=ND_SL[it.pl];H.rg={p:[q[0],.150,q[1]-.325],ax:[0,.18,1],r:.013,hi:.9};H.r=H.rg.p;}else{H.r=[u,.16,w-.02];H.rt=.5;}}H.l=[-.36,.115,.06];H.lt=.35;}});return W;}
function ndPotIn(W){const it=ndMine(),S=ndOn();if(!it||it.sz)return;const c=ndFreeAt('123').sort((a,b)=>Math.hypot(ND_SL[a][0]-W.cu,ND_SL[a][1]-W.cw)-Math.hypot(ND_SL[b][0]-W.cu,ND_SL[b][1]-W.cw))[0];if(!c){toast('All three baskets are busy');return;}ndTouch(it,{pl:c,since:S.t});ndSnd('noodle-drop',.8);const p=W.at(...[ND_SL[c][0],.08,ND_SL[c][1]]);for(let i=0;i<4;i++)wkPuff(p[0]+(Math.random()-.5)*.12,p[1],p[2]+(Math.random()-.5)*.12,{vy:.5,s0:.06,s1:.30,op:.20,l:1.1});W.held=false;}
function ndPotHint(W){const S=ndOn(),h=ndMine();if(h)return'Click over a basket: Drop them in  ·  '+ndCap(ND_THK[clamp(h.k,5,7)])+' ones want about '+ND_NEED[clamp(h.k,0,7)]+' seconds';const up=W.up1();if(up){const p=ndDone(up);return ndLook(p)+(up.wet>.35?'  ·  Shake the water off':'  ·  Dry enough')+'  ·  E: Take it to the bowls  ·  Click: Back in';}
  const it=W.near(W.cu,W.cw,'123');if(!it)return ndFreeAt('123').length===3?'Nothing in yet  ·  E: Step back':'Point at a basket  ·  E: Step back';const p=ndDone(it,ndCook(it,S.t));return ndLook(p)+(p<.6?', still under':', and floating')+'  ·  Click: Lift it out';}
function ndPotUse(){const W=SHF.work,S=ndOn();if(ndMine()){ndPotIn(W);return;}const up=W.up1();if(!up){const it=W.near(W.cu,W.cw,'123');if(it)W.down();else leaveWork();return;}W.took=true;ndTouch(up,{pl:'h',hold:S.slot});leaveWork();sfx('step-wood',.3);}

/* ---- the bowls ---- */
function ndBench(k){const S=ndOn(),r=k.toLowerCase();let it=ndAt(k);const M=ND_MAT,W=shiftWork({id:k,sh:NDK.sh,x:ND_BX[k],z:ND_BZ,yaw:Math.PI,y:ND_T,u:[-.78,.78],w:[-.02,.94],eye:[0,.75,-.27],look:[.0,0,.475],fov:53,reach:1.0,tool:null,cu:.18,cw:.28,
   leave(){ndTool(null);ndPour(W,0);},
   down(){it=ndAt(k);const u=W.cu,w=W.cw,near=(p,d)=>Math.hypot(u-p[0],w-p[1])<d;W.bin=near(ND_BIN,.07)?W.bin:0;
     if(near(ND_BIN,.068)){if(!it)return;if(!W.bin){W.bin=1;toast('Bin this one?','Click again if you\'re sure');return;}W.bin=0;ndTouch(it,{pl:'x'});it=null;W.tool=null;sfx('step-grass',.6);return;}
     for(const s in ND_BOWLS)if(near(ND_BOWLS[s],s==='s'?.115:.135)){W.tool=null;if(it){if(it.sz===s)return;if(!it.sa&&!it.br&&it.k<0&&!it.tp.length){ndTouch(it,{sz:s});ndSnd('bowl-down',.6);}else toast('That one\'s been started','The bin\'s there, if you must');return;}
       const T=ndNext(true),bk=ndAt(r),t=bk&&bk.tk<90&&ndTk(bk.tk)&&![...NDK.objs.values()].some(i=>i.sz&&i.pl!=='x'&&i.tk===bk.tk)?bk.tk:T?T.i:90;it=ndNew(NDK.tag+(NDK.n++%36).toString(36),t,s);it.pl=k;it.since=S.t;NDK.objs.set(it.id,it);ndTouch(it);ndSnd('bowl-down',.7);return;}
     for(const t in ND_BASE)if(near(ND_BASE[t],.066)){W.tool=W.tool==='S'+t?null:'S'+t;sfx('step-grass',.2);return;}
     for(const t in ND_BRO)if(near(ND_BRO[t],.105)){W.tool=W.tool==='B'+t?null:'B'+t;ndSnd('broth-pour',.4);return;}
     for(const[t,x,z]of ND_TUBS)if(Math.abs(u-x)<.104&&Math.abs(w-z)<.088){W.tool=W.tool===t?null:t;sfx('step-grass',.2);return;}
     const b=ndAt(r);if(b&&near(ND_REST,.125)){W.tool=null;if(!it){toast('A bowl first','They\'re on your left');return;}if(it.k>=0){toast('There are noodles in this one already');return;}ndTip(it,b);W.tip=.45;return;}
     if(!it||!near(M,ND_SZ[it.sz].R+.03))return;W.last=null;
     if(W.tool&&W.tool[0]==='S'&&W.tool.length===2){if(it.sa){toast('One spoon\'s plenty');return;}ndTouch(it,{sa:W.tool[1]});ndSnd('broth-pour',.4);W.tool=null;return;}
     if(W.tool&&W.tool.length===1)put(0);},
   up(){if(it&&it.pl===k&&W.dirt){W.dirt=0;ndTouch(it);}},
   drag(dt,du,dw){it=ndAt(k);W.pour=0;W.tip=Math.max(0,(W.tip||0)-dt);if(!W.held||!it)return;const x=W.cu-M[0],z=W.cw-M[1],S_=ND_SZ[it.sz],d=Math.hypot(x,z);
     if(W.tool&&W.tool[0]==='B'&&W.tool.length===2){if(d>S_.R*.95)return;const t=W.tool[1];if(it.br&&it.br!==t){if(!W.mix){W.mix=1;toast('One broth at a time','They don\'t get on');}return;}if(it.lv>=1.36){if(!W.brim||S.t-W.brim>4){W.brim=S.t;toast('That\'s the brim','It can\'t hold any more. Nor could you');}return;}W.pour=1;if(!it.br){it.br=t;it.out=S.t;}it.lv=Math.min(1.36,it.lv+dt*(it.sz==='l'?.40:.55));W.dirt=1;ndSnd('broth-pour',.5,.34);ndTouch(it);return;}
     if(W.tool){if(W.tool.length===1&&(du||dw||'cz'.includes(W.tool)))put(dt);return;}
     /* nothing in your hand and noodles in the bowl: chopsticks, and round you go */
     if(it.k>=0&&d<S_.R*1.1&&d>.008){const a=Math.atan2(z,x)-Math.atan2(z-dw,x-du),e=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(e)<.9&&Math.abs(e)>1e-4){if(!W.dir)W.dir=0;W.dir=lerp(W.dir,Math.sign(e),.2);it.ne=clamp(it.ne+Math.abs(e)*(Math.sign(e)===Math.sign(W.dir)?.062:-.03),0,1);W.dirt=1;W.tw=(W.tw||0)+Math.abs(e);if(W.tw>1.6){W.tw=0;ndSnd('noodle-top',.22);}ndTouch(it);}}},
   hands(H){it=ndAt(k);ndOver(W,H,()=>{const u=W.cu,w=W.cw,S_=it?ND_SZ[it.sz]:null,d=S_?Math.hypot(u-M[0],w-M[1]):9,over=S_&&d<S_.R+.02,rim=S_?S_.h:0;H.l=S_?[M[0]-S_.R-.004,rim*.62,M[1]-.045]:[-.20,.02,.07];H.lt=.30;
      if(!W.tool&&u<-.24){H.l=[u,.09,w];H.lt=.6;H.r=[.26,.03,.02];H.rt=.4;ndPour(W,0);ndTool(null);return;}
      if(W.tool&&W.tool.length===2){const B=W.tool[0]==='B',col=B?ND_BR[W.tool[1]][1]:ND_SA[W.tool[1]][1],h=over?rim+(B?.050:.030):B?.125:.075;W.th=lerp(W.th===undefined?h:W.th,h,.35);const p=B?[u,W.th+.150,w-.112]:[u,W.th+.045,w-.092];H.rg={p,ax:B?[0,.70,-.45]:[0,.42,-.85],r:B?.011:.009,hi:.8,k:B?undefined:'pinch'};H.r=p;W.tl=B?'ladle':'spoon';W.tc=col;}
      else if(W.tool){const h=(over?rim+(W.held?.024:.040):.070);W.th=lerp(W.th===undefined?h:W.th,h,.4);H.rg={k:'pinch',p:[u,W.th+.012,w]};H.r=H.rg.p;W.tl='T'+W.tool;}
      else if(it&&it.k>=0&&over){const h=ndTopY(it,u-M[0],w-M[1])-(W.held?.012:-.022);W.th=lerp(W.th===undefined?h:W.th,h,.5);const p=[u,W.th+.150,w-.108];H.rg={k:'pinch',p};H.r=p;W.tl='sticks';}
      else{H.r=[u,.030,w];H.rt=.5;W.tl=null;W.th=undefined;}});
     if(!W.tool&&W.cu<-.24)return;const u=W.cu,w=W.cw,l=(W.lift||0);if(!W.tl){ndTool(null);ndPour(W,0);return;}const B=W.tl==='ladle';ndTool(W.tl,u,W.th+l,w,W,B&&W.pour?.32:0,0,0);const full=B||W.tl==='spoon';ndPour(W,full?W.pour?2:1:0,W.tc||[1,1,1],u,W.th+l,w,it?ndLv(it):0,B?.0355:.0125);}});
  /* whatever's between your fingers goes on where you're pointing */
  function put(dt){const x=W.cu-M[0],z=-(W.cw-M[1]),R=ND_SZ[it.sz].R*.86,t=W.tool,L=W.last,sp='cz'.includes(t),far=L?Math.hypot(x-L[0],z-L[1]):9;W.ct=(W.ct||0)-dt;if(Math.hypot(x,z)>R)return;if(sp?W.ct>0||far<.010:far<(t==='e'?.045:.030))return;
    if(it.tp.length>=38){if(!W.full){W.full=1;toast('There\'s no more room','It\'s a bowl, not a cart');}return;}const j=sp?.014:.002,X=ndq(x+(Math.random()-.5)*2*j),Z=ndq(z+(Math.random()-.5)*2*j);W.last=[x,z];W.ct=.13;it.tp.push([t,X,Z]);ndSnd('noodle-top',.40);W.dirt=0;ndTouch(it);}
  return W;}
/* out of the basket and into the bowl: they bring some of the pot with them if they weren't shaken */
function ndTip(it,b){const w=b.wet;ndTouch(it,{k:b.k,ev:b.ev,sn:b.sn,ck:b.ck,wet:w,ne:0,lv:it.lv>0?Math.min(1.36,it.lv+w*.16):it.lv,tp:it.tp.slice()});ndTouch(b,{pl:'x'});ndSnd('noodle-drop',.7);}
function ndBenchHint(it,W,k){const b=ndAt(k.toLowerCase()),T=it?ndTk(it.tk):b&&ndTk(b.tk)||ndNext(true),E='  ·  E: ';if(!it)return T?'A '+ND_SZ[T.sz].n+' bowl for '+T.who+': they\'re on your left':b?'Take a bowl, on your left':'Nothing on the rail'+E+'Step back';
  if(!T)return'Whatever you fancy'+E+'Pick it up';if(it.sz!==T.sz&&!it.sa&&!it.br&&it.k<0)return'They asked for the '+ND_SZ[T.sz].n+' one';const have=W.tool,lw=T.sp==='dry'?.5:1;if(!it.sa)return have==='S'+T.sa?'Click: A spoonful in the bowl':'A spoon of '+ND_SA[T.sa][0]+' first: click the pot';
  if(!it.br||it.lv<lw-.16)return have==='B'+T.br?'Hold over the bowl: Pour '+(T.sp==='dry'?'halfway to the line':'up to the red line'):'Now '+ND_BR[T.br][0]+': click the pot on your right';if(W.held&&have&&have[0]==='B'&&have.length===2)return'That\'s '+(it.lv>lw+.14?'over it':'the line');
  if(it.k<0)return b?'Click the basket: Tip the noodles in':'It\'s waiting for its noodles'+E+(W.tool?'Put that down':'Step back');if(it.ne<.6&&!it.tp.length)return W.tool?'Click the tub again to put that back':'Hold and go round and round: Turn them into a nest';
  const n={};for(const p of it.tp)n[p[0]]=(n[p[0]]||0)+1;const miss=[...T.t].filter(c=>(n[c]||0)<ndWant(T,c)*.68);if(miss.length)return(W.tool===miss[0]?'cz'.includes(miss[0])?'Hold and go over it: ':'Click to put it where you want it: ':'Still to go on: ')+miss.map(q=>ND_N[q]).join(', ');
  return'Looks right to me'+E+(T.k==='d'?'Tie it up for '+T.who:'Pick it up');}
function ndBenchUse(k){const it=ndAt(k),S=ndOn(),W=SHF.work;if(!it||it.k<0){if(W.tool){W.tool=null;return;}leaveWork();return;}const T=ndTk(it.tk);ndTouch(it,{pl:'h',hold:S.slot,box:T&&T.k==='d'?1:0});leaveWork();if(T&&T.k==='d')ndSnd('cloth-tie',.6);else ndSnd('bowl-down',.4);}

/* ---------- walking about in there: what E would do where you're standing ---------- */
function ndSpot(){const K=NDK,S=ndOn(),sh=K.sh;if(!P.foot||SHF.work||CINE.sit)return null;const j=P.job&&P.job.shift===K.id?P.job:null;if(j&&j.at==='hand'&&!P.inside&&Math.hypot(FT.x-j.dest.x,FT.z-j.dest.z)<2.7)return['E: Hand over the noodles',ndArrive];
  if(P.inside!==sh)return null;const[lx,lz]=toLocal(sh,FT.x,FT.z),a=FT.yaw,fx=-Math.sin(a),fz=-Math.cos(a),near=(x,z,r,face)=>{const dx=x-lx,dz=z-lz,d=Math.hypot(dx,dz);return d<r&&(face===undefined||(dx*fx+dz*fz)/(d||1)>face);};
  if(K.meal&&!K.meal.at){const q=seatNear();return q?['E: Sit down and eat',()=>ndSitEat(q)]:['Find a stool and tuck in',()=>{}];}
  if(!S){if(near(2.35,-1.75,2.7,.35)&&lx<4)return[(wkShift(K)?'E: Join in, or order from Hanlo':'E: Talk to Hanlo'),ndMenu];return null;}
  const h=ndMine(),busy=k=>myCrew().find(m=>m.s.hands&&m.s.hands.id===k),behind=lz<-1.2&&lx<2.6;
  if(h&&h.sz&&h.k>=0){let b=null,bd=1.5;for(const T of openTickets()){const g=K.guests.find(g=>g.T.i===T.i&&g.st==='wait');if(!g)continue;if(T.k==='m'&&near(ND_TB[T.tb][0],ND_TB[T.tb][1],1.5))return['E: Serve '+T.who,()=>ndServe(h,T)];if(T.k==='c'&&lx>-2.6){const d=Math.abs(g.x-lx)+(lz<0?Math.max(0,-1.5-lz)*.5:Math.max(0,lz-1.1))+(T.i===h.tk?-.4:0);if(d<bd){bd=d;b=T;}}}
    if(b&&(lz<-1.2&&lz>-2.6&&fz>.15||lz>.2&&lz<1.6))return['E: Put it in front of '+b.who,()=>ndServe(h,b)];}
  if(h)for(const m of myCrew())if(m.m&&m.st.foot&&Math.hypot(m.m.fx-FT.x,m.m.fz-FT.z)<1.5&&!m.s.hands&&![...K.objs.values()].some(i=>i.pl==='h'&&i.hold===m.s.slot)){const[mx,mz]=toLocal(sh,m.m.fx,m.m.fz);if(near(mx,mz,1.5,.75))return['E: Hand it to '+m.name,()=>{ndTouch(h,{hold:m.s.slot});sfx('step-wood',.25);}];}
  if(behind&&fz>.15&&lz>-2.55){for(const k of'ABCD')if(Math.abs(lx-ND_BX[k])<.89){const m=busy(k),it=ndAt(k),D=k==='A'||k==='B',on=[m&&m.name+' is on this one',()=>{}];
        if(D){if(m)return on;if(h){if(h.sz||h.ck>0)return[h.sz?'That goes to whoever ordered it':'The bowls are along to the right',()=>{}];if(it)return['There\'s dough on here already',()=>{}];return['E: Put it back on the board',()=>{ndTouch(h,{pl:k});ndDough(k);}];}const T=it?ndTk(it.tk):ndNext();return[it?'E: Carry on with '+(T?T.who+'\'s':'these'):T?'E: Pull noodles for '+T.who+': '+T.n:'E: Pull some noodles',()=>ndDough(k)];}
        if(h&&!h.sz){if(h.ck<=0)return['Those want boiling first. The pot\'s behind you',()=>{}];if(m&&ndAt(k.toLowerCase()))return on;if(ndAt(k.toLowerCase()))return['There\'s a basket on here already',()=>{}];return['E: Stand the basket by the bowls',()=>{ndTouch(h,{pl:k.toLowerCase()});sfx('step-wood',.3);if(!busy(k))ndBench(k);}];}
        if(m)return on;if(h)return it?['There\'s one on here already',()=>{}]:['E: Put it down',()=>{ndTouch(h,{pl:k,box:0});ndSnd('bowl-down',.4);ndBench(k);}];const T=it?ndTk(it.tk):ndNext(true);return[it?'E: Carry on with '+(T?T.who+'\'s':'this one'):T?'E: A bowl for '+T.who+': '+T.n:'E: Work at the bowls',()=>ndBench(k)];}
    if(!h&&Math.abs(lx-1.6)<.5)return['E: Ring the bell',()=>{K.ding=(K.ding||0)+1;ndDing();shiftDirty();}];}
  if(behind&&fz<-.15&&Math.abs(lx-ND_PX)<1.1&&lz>-3.6){const m=busy('P'),n=[...'123'].filter(c=>ndAt(c)).length;if(h&&h.sz)return null;if(m)return[m.name+' is at the pot',()=>{}];return h?[h.ck>0?'E: Give them a bit longer':'E: Into the pot with them',ndPotWork]:n?['E: See to the pot',ndPotWork]:null;}
  if(behind&&lx>-.1&&lx<2.3&&lz<-3.0&&fz<0){if(h&&h.sz){const T=ndTk(h.tk),f=ndFreeAt('FGH')[0];return f&&T&&T.k==='d'?['E: Leave it for '+K.lad+' to take',()=>{ndTouch(h,{pl:f});sfx('step-wood',.35);}]:null;}if(!h){const it=[...'FGH'].map(ndAt).filter(Boolean).sort((p,q)=>Math.abs(ND_RACK[p.pl][0]-lx)-Math.abs(ND_RACK[q.pl][0]-lx))[0];if(it){const t=ndTk(it.tk);return['E: Take '+(t?t.who+'\'s':'it')+' yourself',()=>ndTouch(it,{pl:'h',hold:S.slot})];}}}
  if(!h&&near(2.35,-1.75,1.7,.4))return['E: A word with Hanlo',ndMenu];return h?[h.sz?ndWhere(h):h.ck>0?'To the bowls, on the right of the counter':'To the pot',()=>{}]:null;}
function ndWhere(it){const T=ndTk(it.tk),S=ndOn();if(!T||S.res.has(it.tk))return'Somebody might still want it';return T.k==='d'?'Out to the bike with it: '+ndAddr(T.to).name:T.k==='m'?'Table '+(T.tb+1)+': '+T.who:T.who+' is at the counter';}
function ndDing(){const[x,z]=toWorld(NDK.sh,1.72,-1.02),y=NDK.sh.y+1;sfxAt(SFX['order-bell']?'order-bell':'shop-bell',.9,x,y,z);}
function ndServe(it,T){const S=ndOn(),j=ndJudge(it,T,S.t-S.born[T.i],ndHeat(it,S.t)),pay=pzPay(j.q),tip=pzTip(j.q,0,false);if(!shiftDone(T.i,j.q,pay,tip))return;ndTouch(it,{pl:'t',tk:T.i,box:0});NDK.lastSay=j;toast(starTxt(j.q)+'  '+T.who,j.say);ndSnd('bowl-down',.7);ndHappy(T,j.q);}
function ndHappy(T,q){const g=NDK.guests.find(g=>g.T.i===T.i);if(g){g.q=q;g.hi=q>=72?2.4:0;}if(q>=93&&Math.random()<.6)AMB.later.push([3.4,()=>ndSay(pick(['"That one would have passed inspection."','"I saw that. I will not mention it again. It was good."']))]);}

/* ---------- a bowl of your own ---------- */
function ndMenu(){const K=NDK,S=ndOn(),v=wkShift(K),b=shiftBoard(K.id),R=[],kinds=[ND_EASY[0],ND_MENU[1],ND_MENU[3],ND_MENU[5]].concat(ND_EASY[1]?[]:[]);
  if(!S)if(v)R.push({label:'Put an apron on and join in',sub:'One pulls, one pours. Or both do both',price:K.job.pay,act:()=>{closeBoard();clockOn(K.id);}});
    else R.push({label:'A normal shift',sub:'About six minutes, a few orders at a time. You keep what you make',price:'£600 to £1,300',act:()=>{closeBoard();clockOn(K.id,'0');}},{label:'A busy shift',sub:'The same six minutes, with the drum tower letting out',price:K.job.pay,act:()=>{closeBoard();clockOn(K.id,'1');}});
  else R.push({label:'How are we doing?',sub:S.res.size+' done, '+openTickets().length+' waiting, '+(S.t<K.job.len?fmtTime(K.job.len-S.t)+' to go':'last orders'),price:'£'+shiftSum(S).pay,act:closeBoard},{label:'Take my apron off early',sub:'You\'re paid for what you\'ve done',act:()=>{closeBoard();clockOff('off');}});
  if(!S&&!K.meal)for(const D of kinds){const[n,f,s,sa,br,t]=D,c=ndCost(s,t);R.push({label:n,sub:ndCap(ND_THK[f])+' noodles, '+ND_BR[br][0]+', '+[...t].map(c=>ND_N[c]).join(', '),price:'£'+c,act:()=>{if(P.job&&P.job.at==='hand'){toast('Not with a parcel in your arms');return;}if(P.cash<c){toast('Not enough cash');return;}P.cash-=c;ledger(n,-c);note('Bank','£'+c+' · '+n);closeBoard();ndBuy(D);}});}
  if(b.length)R.push({label:'Best shifts',sub:b.slice(0,4).map(r=>r[0]+' £'+r[1]).join(' · '),act:closeBoard});R.push({label:S?'Back to it':'Just looking',sub:S?'':'You may look. The broth looks back',act:closeBoard});openMenu('The Long Answer',R);}
function ndMake([n,f,s,sa,br,t],id){const it=ndNew(id||'own',90,s);Object.assign(it,{pl:'h',k:f,ev:.96,ck:ND_NEED[f]*1.05,sa,br,lv:1,ne:.95,out:0});const R=ND_SZ[s].R;[...t].forEach((c,q)=>{const n=ND_WANT[c],a0=q/t.length*6.283+.6;for(let i=0;i<n;i++){const a='cz'.includes(c)?i*2.4:a0+(i/(n-1||1)-.5)*1.5,r='cz'.includes(c)?R*.12*(1+i*.9):R*(.42+.16*(i%2));it.tp.push([c,Math.cos(a)*r,Math.sin(a)*r]);}});return it;}
function ndBuy(D){NDK.meal={it:ndMake(D),eat:0,at:null,V:ndView()};SHF.hand={k:'nt',d:'own'};ndSnd('bowl-down',.5);ndSay(pick(['"Carry it with both hands. It is the only rule."','"Sit anywhere. Drink the last of it from the bowl. Nobody is watching."']));}
function ndSitEat(q){SITS.near=q;if(!sitUse())return;const M=NDK.meal,bar=q.y-NDK.sh.y>.15;SHF.hand=null;M.at=[q.x-Math.sin(q.yaw)*(bar?.62:.52),NDK.sh.y+(bar?1.141:.756),q.z-Math.cos(q.yaw)*(bar?.62:.52)];M.yaw=q.yaw;if(M.V.g.parent)M.V.g.parent.remove(M.V.g);scene.add(M.V.g);FT.pitch=-.5;}
function ndBite(){const M=NDK.meal;M.eat++;P.warm=Math.min(100,P.warm+14);fed(8,5);sfx('step-grass',.3);wkTone('slurp',.03,700+Math.random()*300,2);AMB.later.push([.28,()=>wkHush(true)]);if(M.eat>=8){ndMealGone();ndSay(pick(['"Empty. Good. I do not need to ask."','"You drank the last of it from the bowl. Now you live here."']));}else if(M.eat===1)toast('Hot, long and exactly right');else if(M.eat===5)toast('The noise is allowed');}
function ndMealGone(){const K=NDK;if(!K.meal)return;ndDrop(K.meal.V);K.meal=null;if(SHF.hand&&SHF.hand.d==='own')SHF.hand=null;}

/* ---------- deliveries ----------
   A bowl with a lid on, tied up in a cloth: an ordinary parcel (cargo.js), with how hot it is for a clock. The same rules as the pizzerias' */
const ND_TIER={name:'Noodles',ref:16,slack:0,rate:0,cargo:['Hot noodles'],col:'#ff8a4a',fragile:true};_kg.set('Hot noodles',{geo:ndGeo('cloth'),w:.30,h:.18,hold:1.10});
/* front doors a short ride away. The street's own name, and a number */
function ndAddrs(){const K=NDK;if(K.addr)return K.addr;const s=K.s,L=[],r=mulberry(4711),near=YUBLD.filter(B=>{const d=Math.hypot(B.x-s.x,B.z-s.z);return B.town==='Lanshu'&&B.k==='house'&&d>130&&d<560;});
  for(let t=0;t<900&&L.length<20&&near.length;t++){const B=near[Math.floor(r()*near.length)],sn=Math.sin(B.rot),c=Math.cos(B.rot),q=roadAt(B.x+sn*(B.d/2+4),B.z+c*(B.d/2+4));if(!q||!q.r||q.d>14||!q.r.name||!YUROADS.includes(q.r))continue;const x=B.x+sn*(B.d/2+1.2),z=B.z+c*(B.d/2+1.2);if(collideWorld(x,z,.45,q.y+1).hit||L.some(a=>Math.hypot(a.x-x,a.z-z)<34))continue;
    const a={name:(1+Math.floor(r()*88))+' '+(/^Y\d/.test(q.r.name)?'River Road':q.r.name),type:'address',x,z,y:surfaceH(x,z),yaw:B.rot+Math.PI};LOC_ON_NET.set(a,locate(x+sn*3,z+c*3));L.push(a);}
  if(!L.length)L.push({...NDW.way,name:'the bench outside',yaw:0});return K.addr=L;}
const ndAddr=n=>{const L=ndAddrs();return L[n%L.length];};
function ndOutDoor(it,T){const K=NDK,d=ndAddr(T.to);P.job={tier:ND_TIER,cargo:'Hot noodles',dest:d,from:{name:K.sh.name},at:'hand',going:true,left:300,time:300,cond:100,pay:0,shift:K.id,tk:T.i,it:it.id,lateTold:1,condTold:1,who:T.who};MSG.wasJob=P.job;MSG.wasAt='hand';MSG.way=null;K.run=P.job;SHF.hand=null;K.back=0;shiftDirty();
  if(!K.told){K.told=1;tell('hanlo',['That is '+T.who+' at '+d.name+'. It is on your GPS, with how hot it is. {e} by the bike straps it on.','It is soup. Corner accordingly.']);}}
const ndLeft=h=>330*Math.log(Math.max(1,h)/45);
function ndRun(){const K=NDK,j=P.job&&P.job.shift===K.id?P.job:null,S=ndOn();if(K.run&&K.run!==j){const r=K.run;K.run=null;if(S&&!S.res.has(r.tk)){shiftDone(r.tk,0,0,0,true);const it=K.objs.get(r.it);if(it)ndTouch(it,{pl:'x'});}K.back=200;}
  if(!j||!S)return;const it=K.objs.get(j.it);if(!it){P.job=null;return;}const h=ndHeat(it,S.t);j.heat=h;j.left=ndLeft(h);j.say=heatWord(h)+' '+h+'%';MSG.wasAt=j.at;MSG.near=1;if(P.v>14&&!P.foot&&Math.abs(P.steer)>.9)j.cond=Math.max(0,j.cond-.03);if(h<9){toast('It\'s stone cold now','There\'s no point');P.job=null;}}
function ndArrive(){const K=NDK,j=P.job,S=ndOn(),it=K.objs.get(j.it),T=ndTk(j.tk),m=PARCELS.get('me');if(m){unhang(m);PARCELS.delete('me');}P.job=null;MSG.wasJob=null;K.run=null;K.back=240;if(!it||!T||!S)return;
  /* a rough ride: some of the soup's in the cloth */if(j.cond<92)it.lv=Math.max(.15,it.lv-(100-j.cond)*.009);
  const h=j.heat||50,r=ndJudge(it,T,(S.t-S.born[T.i])*.8,h),pay=pzPay(r.q),tip=pzTip(r.q,h,true);let s=r.say;if(j.cond<55)s='"There\'s more in the cloth than in the bowl. I\'ve wrung it out."';else if(h>=66&&r.q>=60&&r.why!=='top')s='"It\'s still steaming. Did you fly?"';
  if(shiftDone(T.i,j.cond<55?Math.min(r.q,45):r.q,pay,tip)){toast(starTxt(r.q)+'  '+T.who,s);note(K.sh.name,heatWord(h)+' on arrival. £'+pay*SHIFT_X+(tip?' and a £'+tip*SHIFT_X+' tip':''));sfx('delivery-done',.5);}ndTouch(it,{pl:'x'});setWay(NDW.way);}

/* ---------- the customers ---------- */
const ND_DP=[3.0,7.3];
function ndGuests(S,dt){const K=NDK,now=S?S.t:0;
  if(S)S.born.forEach((b,i)=>{if(b>now||K.guests.some(g=>g.T.i===i&&g.key===S.key)||S.res.has(i))return;const T=shiftTicket(S,i);if(!T||T.k==='d')return;let P_,yaw,up=0,slot=-1;
    if(T.k==='c'){const used=new Set(K.guests.filter(g=>g.slot>=0&&g.st!=='out').map(g=>g.slot));slot=[1,0,2,3].find(s=>!used.has(s));if(slot===undefined)slot=i%4;const x=ND_STL[slot];P_=[ND_DP,[3.0,4.2],[Math.max(2.0,x+.6),1.35],[x,1.12],[x,ND_STZ+.02]];yaw=0;up=.26;}
    else{const[x,z,s]=ND_TB[T.tb],e=[x+s*.76,z];P_=x>2?[ND_DP,[3.0,3.6],[3.4,1.1],e]:x<-3?[ND_DP,[3.0,4.2],[-2.8,4.1],[x-1.2,z+1.0],[x-1.2,z],e]:[ND_DP,[3.0,4.0],[x+s*1.2,z+.7],e];yaw=s<0?-Math.PI/2:Math.PI/2;}
    const g={T,key:S.key,slot,path:P_,yaw,up,d:0,st:'in',x:P_[0][0],z:P_[0][1],a:0,ph:0,hi:0,p:look(mulberry(Math.floor(T.seed*1e6)),/aged/.test(T.who)?{size:.72}:{})};g.len=P_.slice(1).reduce((q,p,i)=>q+Math.hypot(p[0]-P_[i][0],p[1]-P_[i][1]),0);if(now-b>8){g.d=g.len;g.st='wait';}K.guests.push(g);});
  for(const g of K.guests){const r=S&&S.key===g.key?S.res.get(g.T.i):S?null:{lost:true};
    if(g.st==='in'){g.d+=dt*1.45;g.ph+=dt*6.2;if(g.d>=g.len){g.d=g.len;g.st='wait';}if(r&&r.lost)g.st='out';}
    else if(g.st==='wait'){if(r){g.st='eat';g.w=r.lost?.2:g.up?30:44;}}
    else if(g.st==='eat'){g.w-=dt;if(g.w<=0||!S){g.st='out';const it=[...K.objs.values()].find(i=>i.pl==='t'&&i.tk===g.T.i);if(it&&S===ndOn()&&it.by===S.slot)ndTouch(it,{pl:'x'});}}
    else if(g.st==='out'){g.d-=dt*1.5;g.ph+=dt*6.4;if(g.d<=0)g.gone=true;}
    let d=g.d,i=1;for(;i<g.path.length-1;i++){const l=Math.hypot(g.path[i][0]-g.path[i-1][0],g.path[i][1]-g.path[i-1][1]);if(d<l)break;d-=l;}const a=g.path[i-1],b=g.path[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=clamp(d/l,0,1);g.x=lerp(a[0],b[0],t);g.z=lerp(a[1],b[1],t);g.y=i===g.path.length-1?g.up*smooth(.45,.95,t):0;const mv=g.st==='in'||g.st==='out',ya=mv?Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]))+(g.st==='out'?Math.PI:0):g.yaw;let e=ya-g.a;e=Math.atan2(Math.sin(e),Math.cos(e));g.a+=e*Math.min(1,dt*7);g.hi=Math.max(0,g.hi-dt);}
  if(K.guests.some(g=>g.gone))K.guests=K.guests.filter(g=>!g.gone);
  const C=K.crowd;for(const k in C)C[k].count=0;for(const g of K.guests){const m=C[g.p.kind];if(!m||m.count>=8)continue;const mv=g.st==='in'||g.st==='out',left=S?1-(now-(S.born[g.T.i]||0))/g.T.wait:1;g.p.phase=mv?g.ph:g.T.seed*6;putPerson(m,m.count++,g.p,g.x,(mv?.03:-.02)+g.y,g.z,g.a,mv?1:0,mv?0:g.st==='eat'?10:left<.35?11:g.T.seed<.4?11:10.3);}
  for(const k in C){C[k].instanceMatrix.needsUpdate=true;for(const n of['iTop','iLeg','iHair','iMisc','iVar'])C[k].geometry.attributes[n].needsUpdate=true;}}
/* Hanlo: by the till, off now and then to look into a pot as if it were a bearing */
const ND_ROUND=[[2.40,-1.75,Math.PI,10],[-1.55,-3.45,0,7],[2.40,-1.75,Math.PI,9],[1.05,-3.95,0,5]],ND_COOK={x:2.40,z:-1.75,a:Math.PI,ya:Math.PI,st:'stand',i:0,w:6,ph:0,p:{kind:'staff',top:0x33505a,leg:0x2a2622,hair:0xb8b2aa,skin:.34,size:.99,phase:1.7,va:{x:1,y:0,z:1,w:.96,s:.98}}};
function ndCookWalk(S,dt){const c=ND_COOK,busy=!!S,K=NDK;c.w-=dt;if(c.st==='stand'&&(c.w<=0&&!busy||busy&&c.i%2)){c.i=busy?0:(c.i+1)%4;c.st='walk';}const T=ND_ROUND[c.i],mv=c.st==='walk';
  if(mv){const dx=T[0]-c.x,dz=T[1]-c.z,d=Math.hypot(dx,dz);if(d<.06){c.st='stand';c.w=T[3]+3*Math.random();}else{const s=Math.min(d,dt*1.05);c.x+=dx/d*s;c.z+=dz/d*s;c.ph+=dt*5.2;c.ya=Math.atan2(-dx,-dz);}}else c.ya=T[2];let e=c.ya-c.a;e=Math.atan2(Math.sin(e),Math.cos(e));c.a+=e*Math.min(1,dt*6);
  c.p.phase=mv?c.ph:1.7;const m=K.cookM;putPerson(m,0,c.p,c.x,.03,c.z,c.a,mv?1:0,mv?0:3);m.count=1;m.instanceMatrix.needsUpdate=true;for(const n of['iTop','iLeg','iHair','iMisc','iVar'])m.geometry.attributes[n].needsUpdate=true;}

/* ---------- where everything is drawn ---------- */
const _ndv=new THREE.Vector3();
function ndPlace(S,dt){const K=NDK,sh=K.sh,t=S.t,me=ndOn(),W=SHF.work&&SHF.work.sh===sh?SHF.work:null,tm=FX.time.value;
  for(const it of K.objs.values()){let V=K.views.get(it.id);const c=it.pl;if(c==='x'){if(V){ndDrop(V);K.views.delete(it.id);}if(t-it.since>14)K.objs.delete(it.id);continue;}
    if(!V){V=ndView();K.views.set(it.id,V);}const g=V.g,mine=me&&it.hold===me.slot,m='huvw'.includes(c)&&!mine?shiftMates(K.job).find(q=>q.s.slot===it.hold):null;let par=K.inner,x=0,y=0,z=0,yaw=0,off=false,mode=it.sz?'bowl':'basket',o=V.o||(V.o={});o.tray=false;o.eat=0;o.wv=0;o.sag=0;o.y=0;o.fl=0;o.ck=it.ck;o.sh=true;o.mine=!!(W&&W.id===c);
    if(c==='A'||c==='B'){mode='rope';x=ND_BX[c];z=ND_BZ+.355;y=ND_T+.0135;yaw=Math.PI;const w=W&&W.id===c?W:null,q=w?null:shiftMates(K.job).find(q=>q.s.hands&&q.s.hands.id===c);
      let L=V.L,h=L,lift=0;if(w){L=w.L;h=w.h;w.sag=Math.sqrt(Math.max(0,L*L-h*h))*.80+.012;if(w.grab||w.fold>0)lift=(w.y_||.03)+(w.lift||0)-.012;o.wv=w.wv;}
      else if(q){const hu=clamp(Math.abs(q.s.hands.u),.07,.72);if(q.s.hands.held){V.mh=lerp(V.mh||.2,hu,Math.min(1,dt*14));if(V.mk!==it.k){V.mk=it.k;V.mw=1;L=Math.max(.10,L/2);}L=Math.max(L,V.mh);h=V.mh;lift=.12;}else{V.mh=L;h=L;}V.mw=Math.max(0,(V.mw||0)-dt*1.6);o.wv=V.mw;V.L=L;}else V.L=L=lerp(L,it.k?.28:.10,Math.min(1,dt*2));
      if(w)V.L=L;const sag=Math.sqrt(Math.max(0,L*L-h*h))*.80;o.L=L;o.h=h;o.sag=lift?sag+.012:sag*.12;const r=Math.sqrt(1.5e-4/(3.14159*2*Math.max(.07,L)))*.8;if(lift&&!w)lift=Math.max(lift,o.sag+.03);o.y=lift?Math.max(lift,o.sag*.9+.02):it.k<1?r:Math.min(r,.012);}
    else if('123'.includes(c)){const p=ndDone(it,o.ck=ndCook(it,t));x=ND_PX+ND_SL[c][0];z=ND_PZ-ND_SL[c][1];y=ND_PY+.085;o.wv=.35+.4*smooth(.2,.8,p);o.fl=.075*smooth(.45,.8,p)+.008*Math.sin(tm*3+x*9);o.sh=false;}
    else if('uvw'.includes(c)){o.sh=false;const w=mine?W&&W.id==='P'?W:null:null,hd=m&&m.s.hands&&m.s.hands.id==='P'?m.s.hands:null,u=w?w.cu:hd?hd.u:ND_SL[ND_UP[c]][0],v=w?w.cw:hd?hd.w:ND_SL[ND_UP[c]][1],h=w?(w.hy||.2)-.0+Math.min(.03,(w.sk||0)*.012)*Math.sin(tm*30)+(w.lift||0):.22;x=ND_PX+u;z=ND_PZ-v;y=ND_PY+h;}
    else if(c==='c'||c==='d'){x=ND_BX[c.toUpperCase()]-ND_REST[0];z=ND_BZ+ND_REST[1];y=ND_T+.165;yaw=Math.PI-.5;o.sh=false;}
    else if(c==='C'||c==='D'){x=ND_BX[c]-ND_MAT[0];z=ND_BZ+ND_MAT[1];y=ND_T+.003;yaw=Math.PI;}
    else if(ND_RACK[c]){[x,z]=ND_RACK[c];y=.901;}
    else if(c==='t'){const T=ndTk(it.tk),b=T&&(T.k==='m'?ND_TB[T.tb]:null),q=K.guests.find(g=>g.T.i===it.tk);o.eat=clamp((t-it.since-3)/(T&&T.k==='m'?40:26),0,1);o.eat=Math.floor(o.eat*8)/8;if(b){x=b[0]+b[2]*.22;z=b[1];y=.747;yaw=b[2]<0?-Math.PI/2:Math.PI/2;}else if(q){x=ND_STL[Math.max(0,q.slot)];z=-.34;y=1.131;}else off=true;}
    else if(c==='h'){off=mine?!!(P.job&&P.job.it===it.id):!m||!!(m.st.job&&m.st.job.shift===K.id);o.sh=false;const w=mine&&W&&W.id==='P'?W:null;if(!it.sz){mode=it.ck>0?'basket':'bunch';}
      if(w&&mode==='bunch'){par=scene;const p=w.at(w.cu,.235+(w.lift||0),w.cw);x=p[0];y=p[1];z=p[2];o.L=.26;o.h=.072;o.sag=.17;}
      else if(w){par=scene;const p=w.at(w.cu,.24,w.cw);x=p[0];y=p[1];z=p[2];}
      else{par=mine?MYSELF&&MYSELF.walk.g:m&&m.m&&m.m.walk.g;if(!par)off=true;x=0;z=-.55;if(it.sz){y=it.box?1.13:1.165;o.tray=!it.box;}else if(mode==='basket'){y=1.20;z=-.66;}else{y=1.20;z=-.50;o.L=.27;o.h=.115;o.sag=.17;}}}
    if(!off&&g.parent!==par)par.add(g);g.visible=!off;if(off)continue;
    g.position.set(x,y,z);g.rotation.set(0,yaw,0);ndDraw(it,V,mode,o);V.hot=it.sz&&it.lv>.2&&!it.box?ndHeat(it,t):'uvwcd'.includes(c)?60:0;
    /* tipping them in: the noodles slide down into the bowl, they don't just turn up there */if(it.sz&&o.mine&&W.tip>0){const q=W.tip/.45;V.he.position.y+=q*q*.12;V.he.visible=q<.92;}}
  for(const[id,V]of K.views)if(!K.objs.has(id)){ndDrop(V);K.views.delete(id);}for(let i=0;i<3;i++)K.eb[i].visible=!ndAt(String(i+1))&&!ndAt(ND_UP[i+1]);}
/* steam: off the pot, the broths, anything hot, and out of the vent and the front of the house */
function ndSteam(dt,inn,d){const K=NDK;K.stT=(K.stT||0)-dt;if(K.stT>0)return;K.stT=inn?.13:.22;const r=Math.random(),sh=K.sh;if(!inn||r<.18){if(d<70){wkPuff(sh.x-3.4+(Math.random()-.5)*.4,sh.y+5.75,sh.z+2.7,{vx:.18+Math.random()*.2,vy:.75,vz:.1,s0:.35,s1:1.9,op:.24*(1-.4*FX.night.value),l:3.2});}if(!inn&&d<30&&r<.35)wkPuff(sh.x-1.9+(Math.random()-.5)*4,sh.y+2.0,sh.z+ND_HZ-.2,{vy:.35,vz:.35,s0:.2,s1:.9,op:.07,l:2});return;}
  if(r<.62){const a=Math.random()*6.28,q=Math.sqrt(Math.random())*.36;wkPuff(sh.x+ND_PX+Math.cos(a)*q,sh.y+ND_PY+.10,sh.z+ND_PZ-.5+Math.sin(a)*q*.9,{vy:.42,vz:-.06,s0:.10,s1:.55,op:SHF.work&&SHF.work.id==='P'?.055:.12,l:1.9});return;}
  if(r<.72&&K.pots){const p=K.pots[Math.floor(Math.random()*K.pots.length)];wkPuff(sh.x+p[0],sh.y+p[1],sh.z+p[2],{vy:.2,s0:.05,s1:.18,op:.05,l:1.2});return;}
  const L=[...K.views.values()].filter(V=>V.g.visible&&V.hot>40);if(K.meal&&K.meal.at)L.push(K.meal.V);const V=L[Math.floor(Math.random()*L.length)];if(V){V.g.getWorldPosition(_ndv);wkPuff(_ndv.x+(Math.random()-.5)*.12,_ndv.y+.09,_ndv.z+(Math.random()-.5)*.12,{vy:.22,s0:.04,s1:.20,op:.055,l:1.4});}}

/* ---- tickets, as written by whoever took the order ---- */
const ND_TC={o:'#5aa034',g:'#2f7a2a',e:'#f0a030',m:'#7c5230',f:'#f0dcae',b:'#7e4632',h:'#e8cfa8',s:'#e8e4c8',p:'#e85a7a',c:'#c0200c',z:'#d8c898'},ndCss=c=>'rgb('+c.map(v=>Math.round(v*255)).join()+')';
function ndTicketDraw(g,w,h,T,o){g.fillStyle='#fbf3dc';g.fillRect(0,0,w,h);g.fillStyle=T.k==='d'?'#2f5f8a':T.k==='m'?'#2f6a5c':'#a8261c';g.fillRect(0,0,w,44);g.fillStyle='#fff6e0';g.textBaseline='middle';g.textAlign='left';g.font='800 23px Rubik, sans-serif';g.fillText(T.k==='d'?'DELIVERY':T.k==='m'?'TABLE '+(T.tb+1):'COUNTER',14,24);g.textAlign='right';g.fillText(ND_SZ[T.sz].n.toUpperCase()+' BOWL',w-14,24);
  g.textAlign='left';g.fillStyle='#22180f';let f=31;do g.font='italic 700 '+f+'px Georgia, serif';while(g.measureText(T.n).width>w-28&&--f>14);g.fillText(T.n,14,70);g.font='600 17px Rubik, sans-serif';g.fillStyle='#7a6a58';g.fillText(T.who,14,96);
  /* how thick, drawn as thick as they are */let y=122;g.strokeStyle='#c89a48';const n=[5,4,3][T.f-5]===undefined?4:{5:3,6:4,7:6}[T.f];g.lineWidth={5:5.5,6:3.2,7:1.6}[T.f];for(let k=0;k<n;k++){g.beginPath();for(let x=0;x<=44;x+=4){const Y=y+(k-(n-1)/2)*(22/n)+Math.sin(x*.16+k)*1.8;x?g.lineTo(14+x,Y):g.moveTo(14,Y);}g.stroke();}g.fillStyle='#22180f';g.font='800 21px Rubik, sans-serif';g.fillText(ndCap(ND_THK[T.f])+': '+(1<<T.f),68,y+1);y+=28;
  const line=(c,t)=>{g.fillStyle=c;g.strokeStyle='rgba(40,30,20,.5)';g.lineWidth=1.5;g.beginPath();g.arc(24,y,8.5,0,7);g.fill();g.stroke();g.fillStyle='#22180f';g.font='600 20px Rubik, sans-serif';g.fillText(t,42,y+1);y+=25;};line(ndCss(ND_SA[T.sa][1]),ndCap(ND_SA[T.sa][0]));line(ndCss(ND_BR[T.br][1]),ndCap(ND_BR[T.br][0]));for(const c of T.t)line(ND_TC[c],ndCap(ND_N[c]));
  const wrap=(t,c,q)=>{g.fillStyle=c;g.font='italic 700 '+q+'px Georgia, serif';let l='';for(const s of t.split(' ')){if(g.measureText(l+s).width>w-30){g.fillText(l,14,y);y+=q+2;l='';}l+=s+' ';}g.fillText(l,14,y);y+=q+4;};y+=3;if(T.no)wrap('NO '+ND_N[T.no].toUpperCase()+'!','#c02a1c',23);if(T.odd)wrap(T.odd,'#c02a1c',20);
  if(o){g.fillStyle='#e6dabc';g.fillRect(0,h-32,w,32);g.fillStyle=o.left>.5?'#5aa04a':o.left>.22?'#e0a030':'#d03a24';g.fillRect(0,h-32,w*clamp(o.left,0,1),7);if(o.by){g.fillStyle='#4a4438';g.font='700 18px Rubik, sans-serif';g.fillText(o.by,12,h-11);}}}
function ndTickets(S,dt){const K=NDK,open=[];for(let i=0;i<S.born.length;i++)if(S.born[i]<=S.t&&!S.res.has(i))open.push(i);
  for(const[i,o]of K.tkt)if(!open.includes(i)||o.key!==S.key){K.inner.remove(o.m);o.m.material.map.dispose();o.m.material.dispose();K.tkt.delete(i);}
  let k=0;for(const i of open){const T=shiftTicket(S,i);let o=K.tkt.get(i);if(!o){const c=document.createElement('canvas');c.width=300;c.height=390;const m=new THREE.Mesh(PZ_TG,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide,color:0xd6d0c4}));m.material.map.anisotropy=8;m.scale.set(.185,.24,1);m.rotation.y=Math.PI;K.inner.add(m);o={m,c,key:S.key,x:1.4,sig:''};o.m.position.set(1.4,1.835,-.55);K.tkt.set(i,o);}
    o.x=lerp(o.x,-1.0-k*.205,Math.min(1,dt*5));o.m.position.x=o.x;o.m.rotation.z=.02*Math.sin(i*2.7);k++;
    const mineS=ndOn()?ndOn().slot:-1,L=[...K.objs.values()].filter(q=>q.tk===i&&q.pl!=='x'),it=L.find(q=>q.sz&&(q.k>=0||q.br))||L[0],left=1-(S.t-S.born[i])/T.wait,nm=it?it.by===mineS?'You':(shiftMates(K.job).find(m=>m.s.slot===it.by)||{name:''}).name:'',who=it?'123uvw'.includes(it.pl)?'In the pot':ND_RACK[it.pl]?'On the shelf':nm:'',sig=Math.ceil(left*24)+who;
    if(sig!==o.sig&&!(K.tkD>0)){o.sig=sig;K.tkD=.07;ndTicketDraw(o.c.getContext('2d'),300,390,T,{left,by:who});o.m.material.map.needsUpdate=true;}}
  for(const o of K.tkt.values())o.m.material.color.setScalar(lerp(.84,.62,FX.night.value));K.tkD=(K.tkD||0)-dt;
  /* the one in front of you */const W=SHF.work,id=W&&W.sh===K.sh&&'ABCD'.includes(W.id)?W.id:'',D=id&&'AB'.includes(id),it=id&&(ndAt(id)||!D&&ndAt(id.toLowerCase())),nx=id&&!it?ndNext(!D):null,on=it?it.tk:nx?nx.i:-1,o=K.tkt.get(on);if(!K.prop){K.prop=new THREE.Mesh(PZ_TG,new THREE.MeshBasicMaterial());K.prop.scale.set(.215,.28,1);K.prop.rotation.order='YXZ';K.inner.add(K.prop);}
  K.prop.visible=!!o&&!!id;if(o&&id){if(K.prop.material!==o.m.material)K.prop.material=o.m.material;K.prop.position.set(ND_BX[id]+(D?.52:.62),ND_T+.185,ND_BZ+(D?.68:.655));K.prop.rotation.set(-.35,Math.PI+.26,0);}}

/* ---------- every frame, when you're near ---------- */
function ndTick(dt,live){const K=NDK,sh=K.sh,me=ndOn(),S=wkShift(K);K.t+=dt;
  if(!S&&(K.objs.size||K.tkt.size)){for(const V of K.views.values())ndDrop(V);K.views.clear();K.objs.clear();K.q.length=0;for(const o of K.tkt.values()){K.inner.remove(o.m);o.m.material.map.dispose();o.m.material.dispose();}K.tkt.clear();if(K.prop)K.prop.visible=false;for(const m of K.eb)m.visible=true;}
  if(me&&live)ndMind(me,dt);if(P.job||K.steps&&K.steps.size||COOP.peers.size)pzDoorstep(K);
  const d=Math.hypot(sh.x-bodyX(),sh.z-bodyZ()),inn=P.inside===sh;if(K.away>0)K.away-=dt;K.spot=live&&(inn||P.job)?ndSpot():null;wkPuffs(dt);wkHush();if(!SHF.work&&K.tool)ndTool(null);if(!SHF.work&&K.dish&&K.dish.visible){K.dish.visible=K.jet.visible=false;}
  if(d>70)return;ndSteam(dt,inn,d);{const t=FX.time.value;K.fireL.w=.78*(.90+.07*Math.sin(t*7.3)+.05*Math.sin(t*13.1+1.7));}
  if(!inn&&d>34&&!S)return;ndGuests(S,dt);ndCookWalk(S,dt);if(S){ndPlace(S,dt);ndTickets(S,dt);}K.clkT=(K.clkT||0)-dt;if(K.clkT<0){K.clkT=.25;wkClock(K,S,!!me,K.job,['Pot comes off in','Last orders','served']);}
  if(K.meal){const M=K.meal,V=M.V;if(!inn){ndMealGone();ndSay('"The bowl stays. You may come and go."');}else{if(!M.at){if(MYSELF&&V.g.parent!==MYSELF.walk.g)MYSELF.walk.g.add(V.g);V.g.position.set(0,1.165,-.55);V.g.rotation.set(0,0,0);}else if(!CINE.sit)ndMealGone();else{V.g.position.set(...M.at);V.g.rotation.set(0,M.yaw,0);}if(K.meal){V.g.visible=true;ndDraw(M.it,V,'bowl',{ck:M.it.ck,eat:M.eat/8,tray:!M.at,mine:true,sh:!!M.at});}}}
  if(inn&&live){if(!K.inside){K.inside=true;if(!S&&K.t-K.said>60){K.said=K.t;AMB.later.push([1.4,()=>{if(P.inside===sh&&!wkShift(K))ndSay(pick(['"Sit. Nothing here is urgent except the noodles."','"People ask how I am. I give them a bowl. It is the long answer."','"Thirty years I checked bridges. Nobody ever thanked a bridge. Sit, eat, thank the bowl."','"The stool by the window wobbles. I know by how much."']));}]);}}}else K.inside=false;}
/* what the kitchen does by itself, and what I have to keep an eye on */
function ndMind(S,dt){const K=NDK,h=ndMine();SHF.hand=P.job?null:h?{k:h.sz?h.box?'nc':'nt':h.ck>0?'nb':'nk',d:h.id}:null;ndRun();
  if(h&&h.box===1&&!P.job&&P.foot&&!P.inside){const T=ndTk(h.tk);if(T&&T.k==='d'&&!S.res.has(T.i))ndOutDoor(h,T);}
  if(P.inside===K.sh)K.back=0;else if(K.back>0)K.back-=dt;K.mT=(K.mT||0)-dt;if(K.mT>0)return;K.mT=.4;
  /* two of us put one down in the same place: the later one moves over */
  const seen={};for(const it of[...K.objs.values()].sort((a,b)=>a.id<b.id?-1:1)){const c=it.pl,q=ND_UP[c]&&!ND_SL[c]?ND_UP[c]:c;if('htx'.includes(c))continue;if(seen[q]&&it.by===S.slot){const f=ndFreeAt('AB'.includes(c)?'AB':'123uvw'.includes(c)?'123':'CD'.includes(c)?'CD':'cd'.includes(c)?'cd':'FGH')[0];if('123'.includes(c))it.ck=ndCook(it,S.t);ndTouch(it,f?{pl:f,since:S.t}:{pl:'h',hold:S.slot});}seen[q]=1;}
  /* a ticket's gone but what was made for it hasn't, or it's got its noodles already: they go to somebody else who wants some */
  for(const it of K.objs.values())if(it.by===S.slot&&!'tx'.includes(it.pl)&&(it.tk>=90||S.res.has(it.tk)||!it.sz&&[...K.objs.values()].some(q=>q.sz&&q.tk===it.tk&&q.k>=0&&q.pl!=='x'))){const T=ndNext(!!it.sz);if(T&&!it.box&&!(P.job&&P.job.it===it.id))ndTouch(it,{tk:T.i});}
  if(!iLead())return;const crew=myCrew(),slots=new Set([S.slot,...crew.map(m=>m.s.slot)]);
  for(const it of K.objs.values())if('huvw'.includes(it.pl)&&!slots.has(it.hold)){const f=ndFreeAt(it.sz?it.box?'FGH':'CD':it.ck>0?'cd':'AB')[0];ndTouch(it,f?{pl:f}:{pl:'x'});}
  /* nobody in the kitchen: Hanlo keeps an eye on the pot */
  const c=K.sh,inn=P.inside===c||crew.some(m=>m.st.foot&&Math.hypot(m.st.fx-c.x,m.st.fz-c.z)<8.4);if(!inn)for(const s of'123'){const it=ndAt(s),f=ndFreeAt('cd')[0];if(it&&f&&ndDone(it,ndCook(it,S.t))>1.05)ndTouch(it,{ck:ndCook(it,S.t),pl:f,wet:.1});}
  /* and Little Rusk takes anything that's been on the shelf a while */
  if(!(K.away>0))for(const s of'FGH'){const it=ndAt(s);if(!it||S.t-it.since<(crew.length?45:14))continue;const T=ndTk(it.tk);if(!T||S.res.has(T.i)||T.k!=='d')continue;const j=ndJudge(it,T,S.t-S.born[T.i],Math.max(20,ndHeat(it,S.t)-30));K.away=38;shiftDone(T.i,j.q,pzPay(j.q),pzTip(j.q,30,true));ndTouch(it,{pl:'x'});note(K.sh.name,K.lad+' has taken '+T.who+'\'s. '+starTxt(j.q)+', and warm rather than hot');break;}}

/* ---------- the job: what js/yu/yunoodjob.js passes on ---------- */
Object.assign(NDK,{
  close(){return Math.abs(NDW.x-bodyX())<110&&Math.abs(NDW.z-bodyZ())<110||!!NDK.meal;},tick:ndTick,
  home(){const K=NDK,out=P.job&&P.job.shift===K.id;if(P.inside)return P.inside===K.sh;if(aboard()>=0)return false;const d=Math.hypot(K.s.x-bodyX(),K.s.z-bodyZ());return d<16||(out||K.back>0)&&d<3000;},
  far(){const K=NDK;K.inside=false;K.spot=null;if(K.steps){for(const g of K.steps.values())scene.remove(g);K.steps.clear();}for(const q of WKP){q.t=9;q.s.visible=false;}wkHush(true);ndTool(null);if(K.dish)K.dish.visible=K.jet.visible=false;},
  prompt(){const K=NDK,W=SHF.work,inn=P.inside===K.sh;if(W&&W.sh===K.sh){const k=W.id;return k==='P'?ndPotHint(W):k==='A'||k==='B'?ndDoughHint(ndAt(k),W):ndBenchHint(ndAt(k),W,k);}if(K.meal&&K.meal.at&&CINE.sit)return'E: Eat';if(K.spot)return K.spot[0];return inn?'':undefined;},
  use(){const K=NDK,W=SHF.work;if(W&&W.sh===K.sh){if(W.t<.25)return true;const k=W.id;k==='P'?ndPotUse():k==='A'||k==='B'?ndDoughUse(k):ndBenchUse(k);return true;}if(K.meal&&K.meal.at&&CINE.sit){ndBite();return true;}if(K.spot){const f=K.spot[1];K.spot=null;f();return true;}return false;},
  hold(T){const S=SHF.on,over=S.t-S.born[T.i]-T.wait;for(const it of NDK.objs.values())if(it.tk===T.i&&!'xt'.includes(it.pl)&&(it.sz?it.k>=0:it.ck>0))return over<(T.k==='d'?240:35);return false;},
  start(joined){const K=NDK;if(!joined)K.objs.clear();K.q.length=0;K.tag=Math.floor(Math.random()*1296).toString(36).padStart(2,'0');K.n=0;K.run=null;K.back=0;K.away=0;K.told=0;ndMealGone();ndSay(joined?'"Two of you. Good. One pulls, one pours. Nobody pushes."':'"Apron. Read the ticket. Pull wide, bring your hands together, pull wide again. The dough will tell you if you are rude to it."');},
  stop(why,R){const K=NDK;K.run=null;K.back=0;SHF.hand=null;if(why==='left'){note('The Long Answer','Your shift\'s over. Hanlo has folded your apron. It took a while, it\'s very square');return;}
    const L=[{label:starTxt(R.q)+'  '+(R.q>=88?'Would carry traffic':R.q>=70?'Sound, no cracks':R.q>=50?'Sound enough':'Standing, at least'),sub:pick(R.q>=50?['"I have signed off worse bridges."','"Good work. The broth thinks so too, and it has opinions."','"You have flour on both elbows. That is correct."']:['"Nothing collapsed. We begin there."','"Tomorrow the dough will have forgotten. So will I."']),act:closeBoard},{label:R.n+(R.n===1?' bowl':' bowls'),sub:(R.top?'Best of the lot: '+R.top.n+', for '+R.top.who:'')+(R.lost?(R.top?'. ':'')+R.lost+' gave up and went home':''),act:closeBoard},{label:R.best?'Your best shift yet':'Takings',sub:'£'+(R.pay-R.tip)+' and £'+R.tip+' in tips',price:'£'+R.pay,act:closeBoard}];
    if(P.inside===K.sh&&!phoneOpen&&why==='done')openMenu('That\'s the pot off',L);else note('The Long Answer','Shift done: '+starTxt(R.q)+', '+R.n+' served, £'+R.pay);},
  fresh(T){const K=NDK,inn=P.inside===K.sh;if(!inn&&!(P.job&&P.job.shift))return;if(inn){ndDing();sfx('ticket-print',.35);}if(T.k==='d')note(K.sh.name,'To go out: '+T.n+' for '+T.who);else if(!SHF.work&&!K.spot&&T.i<3)toast('Hanlo','"'+T.who+(T.k==='m'?', table '+(T.tb+1):'')+'. '+T.n+'."');},
  mateDid(T,r,name){if(r.lost){note('The Long Answer',T.who+' gave up and went home');return;}note('The Long Answer',name+(T.k==='d'?' got '+T.who+'\'s there: ':' served '+T.who+': ')+starTxt(r.q));ndHappy(T,r.q);},
  out(){return wkOut(NDK,ndPack);},heard(s,str){const it=ndUnpack(str);if(it)wkHear(NDK,it,26);},
  mateHands(m,s){const K=NDK,k=s.hands.id,pot=k==='P',x=pot?ND_PX:ND_BX[k];if(x===undefined)return null;const c=pot?1:-1,z=pot?ND_PZ:ND_BZ,p=(u,h,w)=>{const dx=K.sh.x+x+c*u-m.fx,dz=K.sh.z+z-c*w-m.fz,q=m.fyaw;return[dx*Math.cos(q)-dz*Math.sin(q),h,dx*Math.sin(q)+dz*Math.cos(q)];},u=s.hands.u,w=s.hands.w,a=Math.max(.08,Math.abs(u));
    if(pot)return[p(-.34,ND_PY+.13,.06),p(u,ND_PY+(['u','v','w'].some(ndAt)?.24:.17),w-.28)];if(k==='A'||k==='B')return s.hands.held?[p(-a-.02,ND_T+.13,.34),p(a+.02,ND_T+.13,.34)]:[p(-.24,ND_T+.05,.2),p(u,ND_T+.06,w)];return[p(-.14,ND_T+.07,.24),p(u,ND_T+(s.hands.held?.13:.15),w-.05)];},
  jobOut(j){return[j.dest?ndAddrs().indexOf(j.dest):0,Math.round(j.heat||0),Math.round(j.cond),['hand','bike'].indexOf(j.at),j.tk,j.it];},
  jobIn(a){const L=ndAddrs(),h=Math.round(num(a[1],0,100,0));return{tier:ND_TIER,cargo:'Hot noodles',dest:L[Math.round(num(a[0],0,L.length-1,0))],from:{name:'The Long Answer'},left:Math.round(ndLeft(h)),say:heatWord(h)+' '+h+'%',cond:num(a[2],0,100,100),pay:0,at:a[3]===1?'bike':'hand',tk:Math.round(num(a[4],0,90,90)),it:String(a[5]||'').slice(0,3)};},
  board(){if(NDK.best)wkBest(NDK.best,'noodle',[['Hanlo',152],['Little Rusk',87],['The Second Bridge',149]]);}});
