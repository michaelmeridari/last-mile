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
const ND_BOWLS={s:[-.64,.15],l:[-.64,.42]},ND_BASE={y:[-.36,.10],t:[-.36,.255],x:[-.36,.41]},ND_BRO={c:[.63,.14],r:[.63,.345],d:[.63,.55]},ND_REST=[.33,.12],ND_BIN=[.37,.45];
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
const ndTopY=(it,x,z)=>{const S=ND_SZ[it.sz],y=ndLv(it);if(it.k<0)return y;const R=S.R*.80,d=Math.hypot(x,z)/R,top=Math.max(S.h*(.60+.16*it.ne),y+S.h*(.02+.16*it.ne));return Math.max(y,lerp(top,S.h*.42,Math.pow(clamp(d,0,1.1),2.2)));};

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
const ND_HN={3:9,4:16,5:28,6:46,7:74},ND_HR={3:.0052,4:.0038,5:.0029,6:.0021,7:.0015};
/* the heap: radius 1, about 1 high. The tangle goes anywhere; the nest goes round */
function ndHeap(k){k=clamp(k,3,7);const id='h'+k;if(ND_G[id])return ND_G[id];const r=mulberry(k*31),N=ND_HN[k],n=22,S=[];for(let q=0;q<N;q++){const A=[],B=[],y0=q/N,R0=Math.sqrt(r())*.72,a0=r()*6.28,cx=Math.cos(a0)*R0*.55,cz=Math.sin(a0)*R0*.55,w=2.2+r()*2.6,e=.30+r()*.42,ph=r()*6.28,f=1+Math.floor(r()*3);
    const rr=.94*Math.pow(1-y0*.86,.7)*(.42+.58*r()),b0=r()*6.28,up=.10+.86*y0;for(let i=0;i<=n;i++){const t=i/n,a=ph+t*w*1.9;let x=cx+Math.cos(a)*e*(1+.3*Math.sin(t*9+ph)),z=cz+Math.sin(a*1.13)*e,l=Math.hypot(x,z);if(l>.96){x*=.96/l;z*=.96/l;l=.96;}A.push([x,clamp(.08+.66*y0*(1-.45*l*l)+.12*Math.sin(t*6.28*f+ph)*(1-l*.6),.02,.95),z]);
      const b=b0+t*4.4,R=rr*(1+.05*Math.sin(t*12+ph));B.push([Math.cos(b)*R,clamp(up*(1-.62*R*R)+.05*Math.sin(t*9+ph)+.03,.02,1.04),Math.sin(b)*R]);}S.push([A,B]);}return ND_G[id]=ndTubes(S,4);}
const ND_VS=`attribute vec3 cB,tA,tB;attribute vec2 aI;uniform float uMode,uH,uR,uSag,uSp,uRow,uT,uWv,uNe,uSn;uniform vec3 uS;varying vec3 vN,vW;varying vec2 vI;
void main(){vec3 c,t;float D=1.;if(uMode<.5){float s=position.x,e=1.-s*s,m=abs(s),bn=mix(.20,1.,smoothstep(1.,.70,m)),q=uSag*(1.+.16*position.z*step(.02,uSag));
  c=vec3(s*uH,-q*e+position.z*uRow*bn,position.y*uSp*bn);c.y+=uWv*.007*e*sin(s*8.+position.y*5.-uT*13.);c.z+=uWv*.009*e*sin(s*5.+position.z*6.+uT*11.);t=normalize(vec3(uH,2.*q*s,0.));D=.86+.14*position.z;}
 else{c=mix(position,cB,uNe);t=normalize(mix(tA,tB,uNe)*uS+vec3(1e-4));D=mix(.52,1.,smoothstep(.0,.75,c.y));c.x+=uWv*.10*sin(uT*2.3+c.z*5.+aI.y*7.);c.z+=uWv*.10*cos(uT*2.0+c.x*5.+aI.y*9.);c.y+=uWv*.08*sin(uT*3.1+aI.y*20.);c*=uS;}
 vec3 u=normalize(cross(t,vec3(.13,1.,.21))),v=cross(u,t),n=u*cos(aI.x)+v*sin(aI.x);vec4 w=modelMatrix*vec4(c+n*uR,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);vI=vec2(aI.y,D);gl_Position=projectionMatrix*viewMatrix*w;if(aI.y<uSn)gl_Position=vec4(3.,3.,3.,1.);}`;
const ND_FS=`uniform vec3 uCol;uniform float uGl,uN;varying vec3 vN,vW;varying vec2 vI;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW),l=normalize(vec3(.35,1.,.25)),l2=normalize(vec3(-.6,.7,-.45));float d=.60+.36*max(0.,dot(n,l))+.16*max(0.,dot(n,l2)),s=pow(max(0.,dot(n,normalize(l+v))),34.)*.5+pow(max(0.,dot(n,normalize(l2+v))),20.)*.2;
 vec3 c=uCol*(.88+.17*fract(vI.x*7.3))*mix(vec3(.80,.66,.48),vec3(1.),smoothstep(.5,1.,vI.y))*(.45+.55*vI.y);vec3 o=(c*vec3(1.05,.99,.90)*d+vec3(1.,.93,.8)*s*uGl)*mix(1.,.92,uN);o=mix(o,1.-exp(-o*1.5),smoothstep(.45,1.,max(o.r,max(o.g,o.b))));gl_FragColor=vec4(o,1.);}`;
const ndMat=()=>{const v=x=>({value:x});return new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:ND_VS,fragmentShader:ND_FS,uniforms:{uMode:v(0),uH:v(.1),uR:v(.01),uSag:v(0),uSp:v(0),uRow:v(0),uT:FX.time,uWv:v(0),uNe:v(0),uSn:v(0),uS:v(new THREE.Vector3(1,1,1)),uCol:v(new THREE.Color(.95,.88,.72)),uGl:v(.3),uN:FX.night}});};
/* raw and floury, then glossy and gold, then grey and swollen */
const _ndc=new THREE.Color();function ndColour(m,p){const U=m.uniforms;U.uCol.value.setRGB(.965,.905,.76).lerp(_ndc.setRGB(.975,.845,.52),smooth(.15,.9,p)).lerp(_ndc.setRGB(.83,.755,.60),smooth(1.35,2.1,p));U.uGl.value=lerp(.08,.85,smooth(.05,.5,p))*(1-.5*smooth(1.4,2.1,p));}
/* the soup: a disc with oil on it. uC what colour, uB what the spoon of sauce does to it, uO oil */
const ndSoupM=()=>{const v=x=>({value:x});return new THREE.ShaderMaterial({uniforms:{uC:v(new THREE.Color()),uB:v(new THREE.Color()),uK:v(0),uO:v(.3),uT:FX.time,uN:FX.night,uS:v(0),uP:v(0)},vertexShader:'varying vec3 vW;varying vec2 vU;void main(){vU=position.xz;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform vec3 uC,uB;uniform float uK,uO,uT,uN,uS,uP;varying vec3 vW;varying vec2 vU;${GLSL_NOISE}
  void main(){float r=length(vU);vec3 V=normalize(cameraPosition-vW);vec2 p=vU+.02*vec2(sin(uT*.7+vU.y*7.),cos(uT*.6+vU.x*7.));float a=atan(p.y,p.x)+r*2.4;float sw=vn(vec2(a*1.6+4.,r*5.+uS))*.6+vn(p*5.+9.)*.4;vec3 c=uC*(.86+.22*vn(p*3.+uT*.05));c=mix(c,uB,uK*mix(1.,smoothstep(.36,.70,sw),uP));
   float o=0.,e=0.;for(int k=0;k<2;k++){float z=k==0?5.5:10.;vec2 q=p*z+float(k)*7.3+vec2(uT*.03,0.),i=floor(q),f=fract(q)-.5;float h=h21(i+3.),R=(.12+.26*h)*step(1.-uO,h21(i+9.)),d=length(f-(vec2(h21(i),h21(i+5.))-.5)*.35);o=max(o,smoothstep(R,R-.04,d));e=max(e,smoothstep(.05,.0,abs(d-R+.02))*step(.01,R));}
   c=mix(c,c*1.35+vec3(.10,.055,.01),o*.55);c+=vec3(.30,.20,.09)*e*.45;c*=mix(1.,.62,smoothstep(.80,1.,r));vec3 n=normalize(vec3(.04*sin(vU.x*23.+uT*1.7),1.,.04*cos(vU.y*21.+uT*1.3)));float s=pow(max(0.,dot(n,normalize(normalize(vec3(.35,1.,.25))+V))),90.)*.55+pow(max(0.,dot(n,normalize(normalize(vec3(-.6,.7,-.45))+V))),40.)*.22;
   vec3 g=c*vec3(1.03,.98,.90)+vec3(1.,.92,.78)*(s+.10*pow(1.-clamp(V.y,0.,1.),3.));gl_FragColor=vec4(g*mix(1.,.92,uN),1.);}`});};
const ndDisc=new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2);

/* ---- one piece of something on top, standing on y, turned by a; s a number of its own so no two are alike ---- */
function ndPiece(p,t,x,y,z,a,s){const r=mulberry(Math.floor(s*977)+11),C=h=>new THREE.Color(h),q=.92+.18*r();p.at(x,y,z,a);
  const sheet=(f,nu,nv,c)=>{for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)p.quad(f(i/nu,(j+1)/nv),f((i+1)/nu,(j+1)/nv),f((i+1)/nu,j/nv),f(i/nu,j/nv),typeof c==='function'?c((i+.5)/nu,(j+.5)/nv):c);};
  if(t==='o'){for(let k=0;k<4;k++){const e=k*1.7+s*6,R=k?.0135:0,g=k%2?0x4f9a2e:0x7cbc48;p.geo(new THREE.TorusGeometry(.0058*q,.0019,5,12),C(g),new THREE.Matrix4().makeRotationX(Math.PI/2+(r()-.5)*.7).setPosition(Math.cos(e)*R,.0032+.0012*(k%2),Math.sin(e)*R));}}
  else if(t==='g'){const L=.030*q;for(const e of[-.35,.4]){const c=Math.cos(e),d=Math.sin(e),R=(u,h,v)=>[u*c+v*d,h,-u*d+v*c];sheet((u,v)=>R((u-.5)*.010*(1.1-.3*v),.0035+.0035*Math.sin(u*3.14),-L+v*L),2,2,C(0xe6eecb));sheet((u,v)=>R((u-.5)*.032*Math.sin(Math.PI*(.12+.80*v)),.0045+.0060*Math.sin(v*5+s*6)*(Math.abs(u-.5)*1.6)+.0045*Math.sin(v*3.14),v*L*1.05),4,5,(u,v)=>C(Math.abs(u-.5)<.14?0x9cc060:v>.5?0x2f6a26:0x3f822c));}}
  else if(t==='e'){const E=new THREE.SphereGeometry(1,18,8,0,6.2832,Math.PI/2,Math.PI/2);p.geo(E,(c,X,Y)=>c.setRGB(.97,.95,.90).multiplyScalar(.90+.1*clamp(1+Y/.02,0,1)),new THREE.Matrix4().makeScale(.0205*q,.0125,.0262*q).setPosition(0,.0135,0));const n=22,yR=.60,d=(w,h,c0,c1)=>{const k=p.k;p.v(0,h,.0015,0,1,0,c0);for(let i=0;i<=n;i++){const e=i/n*6.2832;p.v(Math.cos(e)*.0205*q*w,h-(w<1?.0008:0),Math.sin(e)*.0262*q*w+(w<1?.0015:0),0,1,0,c1);if(i)p.i.push(k,k+i+1,k+i);}};d(1,.0137,C(0xfffaf0),C(0xf6efdf));d(yR,.0148,C(0xf08a18),C(0xf6ac34));d(yR*.55,.0152,C(0xea7410),C(0xf08a18));}
  else if(t==='m'){const c=C(0x7c5230),R=.0185*q;p.geo(new THREE.SphereGeometry(1,16,7,0,6.2832,0,Math.PI/2),(K,X,Y,Z)=>{const u=X/R,v=Z/R,e=Math.min(Math.abs(u),Math.abs(v),Math.abs(u-v)*.7);K.copy(c).multiplyScalar(.82+.3*vnoise(X*240+9,Z*240));if(e<.10&&Math.hypot(u,v)<.72)K.setRGB(.93,.84,.68);},new THREE.Matrix4().makeScale(R,.0098,R).setPosition(0,.0035,0));p.tube([0,.0036,0],[0,.0008,0],R,R*.90,16,0xd8b98a,true);}
  else if(t==='f'){const h=.0135*q,w=.0128;p.box(-w,0,-w,w,h,w,C(0xfaf3e0));for(const e of[0,1])p.quad([-w*.82,h+.0004,w*.82],[w*.82,h+.0004,w*.82],[w*.82,h+.0004,-w*.82],[-w*.82,h+.0004,-w*.82],C(0xe2b262));p.quad([-w*.6,h+.0007,w*.55],[w*.5,h+.0007,w*.6],[w*.55,h+.0007,-w*.5],[-w*.55,h+.0007,-w*.6],C(0xefcb8c));for(const e of[-1,1]){p.box(-w-.0004,h*.80,e*w-.0006,w+.0004,h+.0003,e*w+.0006,C(0xcf9a48));p.box(e*w-.0006,h*.80,-w,e*w+.0006,h+.0003,w,C(0xcf9a48));}}
  else if(t==='b'){const H=(u,v)=>.0045+.0038*Math.sin(u*5.5+s*9)*Math.cos(v*3+s*5);sheet((u,v)=>{const X=(u-.5)*2,Z=(v-.5)*2,k=1-.16*(X*X*Z*Z);return[X*.0225*q*k,H(u,v),Z*.0150*k];},8,5,(u,v)=>{const f=vnoise(u*7+s*30,v*9);return v>.82?C(0xead2b4):f>.70?C(0xc08a6c):C(f>.42?0x7e4632:0x6a3626);});}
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
  else if(n==='ladle')g=wkGeo(p=>{wkLathe(p,[[0,.001],[.020,.003],[.034,.014],[.040,.032],[.0385,.032],[.032,.0155],[.019,.0052],[0,.0032]],0x9a6a3a,22);p.tube([0,.030,-.036],[0,.115,-.095],.0058,.0058,8,0x8a5c30);p.tube([0,.115,-.095],[0,.225,-.160],.0068,.0078,8,0xa87440,true);});
  else if(n==='spoon')g=wkGeo(p=>{p.geo(new THREE.SphereGeometry(1,14,8,0,6.2832,Math.PI/2,Math.PI/2),0xf0ece0,new THREE.Matrix4().makeScale(.0155,.0085,.021).setPosition(0,.010,0));p.tube([0,.011,-.018],[0,.060,-.115],.0048,.0060,8,0xf0ece0,true);});
  else if(n==='sticks')g=wkGeo(p=>{for(const e of[-1,1]){p.tube([e*.0045,0,0],[e*.009,.105,-.075],.0018,.0032,7,0x7a2a1c);p.tube([e*.009,.105,-.075],[e*.0125,.190,-.136],.0032,.0040,7,0x5a1a14,true);p.tube([e*.0110,.150,-.1075],[e*.0113,.156,-.1118],.0045,.0045,7,0xd8a848,true);}});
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
  if(V.ro.visible){const k=clamp(it.k,0,7),N=1<<k,U=V.ro.material.uniforms,G=ndRope(k);if(V.ro.geometry!==G)V.ro.geometry=G;const L=o.L,r=Math.sqrt(1.5e-4/(3.14159*N*2*Math.max(.07,L)))*(k>4?1.22:1),c=ndCols(N);U.uR.value=r;U.uH.value=o.h;U.uSag.value=o.sag||0;U.uSp.value=c>1?Math.min(.082,c*r*1.32):0;U.uRow.value=N>1?Math.min(.030,Math.ceil(N/c)*r*1.1):0;U.uWv.value=o.wv||0;U.uSn.value=it.sn*.8;U.uMode.value=0;ndColour(V.ro.material,p);V.ro.position.y=o.y||0;V.sh.visible=mode==='rope';V.sh.scale.set(o.h*2.5,1,.22);}
  if(V.he.visible){const k=clamp(it.k,3,7),U=V.he.material.uniforms,G=ndHeap(k);if(V.he.geometry!==G)V.he.geometry=G;U.uR.value=ND_HR[k]*(1+.45*smooth(1.2,2.1,p))*(1+.12*smooth(.3,1,p));U.uSn.value=it.sn*.7;ndColour(V.he.material,p);
    if(bowl){const S=ND_SZ[it.sz],R=S.R*.845,top=ndTopY(it,0,0)-.006;U.uNe.value=it.ne;U.uWv.value=o.wv||0;U.uS.value.set(R,Math.max(.012,(top-S.h*.20)*(1-(o.eat||0)*.8)),R);V.he.position.set(0,S.h*.20,0);if(o.eat)U.uSn.value=Math.min(.97,o.eat*.95);U.uCol.value.lerp(ND_MIX.setRGB(...(it.br?ND_BR[it.br][1]:[.9,.8,.6])),it.lv>0?.13:0);}
    else{U.uNe.value=0;U.uWv.value=o.wv||0;U.uS.value.set(.078,.105,.078);V.he.position.set(0,-.142+(o.fl||0),0);}}
  if(bowl&&!box){const S=ND_SZ[it.sz];if(V.bo.geometry!==ndGeo('b'+it.sz))V.bo.geometry=ndGeo('b'+it.sz);const y=ndLv(it)*(o.eat?1-.72*o.eat:1),U=V.br.material.uniforms;V.br.position.y=it.lv>0?Math.max(.0085,y):.0085;const R=it.lv>0?ndRad(S,V.br.position.y):S.r*.62;V.br.scale.set(R,1,R);const b=it.sa?ND_SA[it.sa][1]:null;
    if(it.br){U.uC.value.setRGB(...ND_BR[it.br][1]);if(b)U.uC.value.lerp(ND_MIX.setRGB(...b),it.sa==='y'?.10:.20);U.uK.value=b&&it.ne<.3?.35*(1-it.ne/.3):0;U.uP.value=1;U.uO.value=it.br==='r'?.75:it.sa==='t'?.35:.45;}else{U.uC.value.setRGB(...(b||[.8,.6,.3]));U.uK.value=0;U.uP.value=0;U.uO.value=.1;}if(b)U.uB.value.setRGB(...b);
    /* what's on top is built again only when something's gone on or come off. Where the noodles have settled since, it goes up or down with them */
    const n=it.tp.length,sig=n+','+it.sz+','+(it.k<0?0:1)+','+(o.eat||0),yy=ndTopY(it,0,0);if(n&&V.tn!==sig+it.id&&(o.mine||_ndB!==FX.time.value)){_ndB=FX.time.value;V.tn=sig+it.id;V.ty=yy;const P_=new GB();it.tp.forEach(([t,x,z],i)=>{if(o.eat&&i/n<o.eat*1.15)return;let y=ndTopY(it,x,z);if(!'cz'.includes(t))y+=Math.min(.012,.0035*it.tp.slice(0,i).filter(q=>!'cz'.includes(q[0])&&Math.hypot(q[1]-x,q[2]-z)<.017).length);if(it.k<0)y-=.003;ndPiece(P_,t,x,y,z,pzHash(Math.round(x*400),Math.round(z*400)+7)*6.283,pzHash(Math.round(z*400),Math.round(x*400)+3));});
      V.tp.geometry.dispose();V.tp.geometry=P_.build();V.tp.geometry.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(P_.k*2),2));}V.tp.position.y=n?yy-(V.ty||yy):0;}}
