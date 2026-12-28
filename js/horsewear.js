/* ---------- what the horses wear ----------
   Rose's idea: at the saddles, whichever stable they're in, you choose the leather and the blanket, and every horse you get on after that is
   dressed the same. Kept in localStorage lm-tack.
     HWR.my     {l: leather, c: blanket (0 each horse's own, 1 none at all, 2 and up HWCL), p: pattern}
     hwCode     the same as one number, which is how your mate gets it (state.HK)
     hwTick     every frame from updateHorses: dresses each one by whoever has it. Camels keep their own saddles, and take the colour */
const HWLE=[['Saddle brown',0x7a5a3a,1,1,1],['Black',0,.30,.34,.42],['Dark oak',0,.62,.56,.52],['Tan',0,1.95,2.05,1.95],['Oxblood',0,1.45,.52,.70],['Cream',0,4.1,6.6,10.5],['Forest green',0,.38,1.35,1.30],['Navy',0,.34,.85,3.2],['Plum',0,1.15,.75,2.7]].map(([n,,r,g,b])=>({n,r,g,b})),
 HWCL=[['White',0xf0ebde],['Cream',0xe2d2ae],['Sand',0xc4a26c],['Sunflower',0xe0a82c],['Burnt orange',0xc8602a],['Red',0xa8261f],['Burgundy',0x5e1a28],['Rose',0xd07a90],['Lilac',0xa48ac8],['Plum',0x5e3070],['Sky',0x7fb0cc],['Cornflower',0x4a74c0],['Navy',0x22305c],['Teal',0x1f7078],['Sage',0x8a9f74],['Forest',0x285238],['Chocolate',0x4a2e1e],['Grey',0x868a90],['Black',0x222226]],
 HWPT=[['Quilted','The way they come'],['Two stripes','Down each side, like a proper rider'],['Woven bands','Like the ones on the road out east'],['Checked','A picnic, more or less'],['Little stars','For riding home late']];
const HWR={my:{l:0,c:0,p:0},m:new Map()};
try{const o=JSON.parse(localStorage.getItem('lm-tack')||'{}');if(HWLE[o.l])HWR.my.l=o.l;if(Number.isInteger(o.c)&&o.c>=0&&o.c<HWCL.length+2)HWR.my.c=o.c;if(HWPT[o.p])HWR.my.p=o.p;}catch(_){}
const hwCode=(o=HWR.my)=>o.l+o.c*16+o.p*1024,hwOf=n=>{n=Math.floor(num(n,0,8191,0));const o={l:n%16,c:(n>>4)%64,p:n>>10};return{l:HWLE[o.l]?o.l:0,c:o.c<HWCL.length+2?o.c:0,p:HWPT[o.p]?o.p:0};};
function hwMat(q,n){const o=hwOf(n),pad=o.c>1?HWCL[o.c-2][1]:q.d.pad,camel=q.d.kind==='camel',k=(camel?'c':'')+n+'|'+pad;let m=HWR.m.get(k);if(!m){m=horseTackMat(pad,k,camel?null:HWLE[o.l],o.c===1&&!camel,o.p);HWR.m.set(k,m);}return m;}
function hwTick(q){let n=hwCode();if(q.mode==='mate'){const m=COOP.mates.get(q.own);if(m&&m.s.raw&&m.s.raw.HK!==undefined)n=num(m.s.raw.HK,0,8191,0);}if(q.hw!==n){q.hw=n;q.H.tack.material=hwMat(q,n);}}
{const f=myState;myState=function(){const s=f(),on=HO.me>=0&&hwCode()>0;if(on){s.HK=hwCode();HWR.had=true;}else if(HWR.had){s.HK=null;HWR.had=false;}return s;};}
const hwSet=(k,v)=>{HWR.my[k]=v;try{localStorage.setItem('lm-tack',JSON.stringify(HWR.my));}catch(_){}sfx('step-wood',.3);};
const hwHex=l=>'rgb('+[.19*l.r,.095*l.g,.045*l.b].map(v=>Math.round(255*Math.pow(Math.min(1,v),1/2.2))).join()+')',hwCss=c=>'#'+c.toString(16).padStart(6,'0');
function hwMenu(back){const o=HWR.my;openMenu('Saddle and blanket',[
  {label:'The saddle',sub:HWLE[o.l].n+' leather',pic:hwHex(HWLE[o.l]),act:()=>openMenu('What colour leather?',[...HWLE.map((l,i)=>({label:l.n,sub:i===o.l?'What they\'re wearing':'Saddle, straps and bridle',pic:hwHex(l),act:()=>{hwSet('l',i);hwMenu(back);}})),{label:'Back',act:()=>hwMenu(back)}])},
  {label:'The blanket',sub:o.c===0?'Everybody in their own colour':o.c===1?'None':HWCL[o.c-2][0],pic:o.c>1?hwCss(HWCL[o.c-2][1]):'linear-gradient(90deg,#b8442c,#2f5fa0,#3f8f86)',act:()=>openMenu('What colour blanket?',[{label:'Their own',sub:'Each horse has one it came with',pic:'linear-gradient(90deg,#b8442c,#2f5fa0,#3f8f86)',act:()=>{hwSet('c',0);hwMenu(back);}},{label:'No blanket',sub:'Just the saddle',act:()=>{hwSet('c',1);hwMenu(back);}},...HWCL.map(([n,c],i)=>({label:n,sub:o.c===i+2?'What they\'re wearing':'',pic:hwCss(c),act:()=>{hwSet('c',i+2);hwMenu(back);}})),{label:'Back',act:()=>hwMenu(back)}])},
  {label:'The pattern',sub:HWPT[o.p][0],off:o.c===1,why:'There\'s no blanket to put it on',act:()=>openMenu('What sort of blanket?',[...HWPT.map(([n,s],i)=>({label:n,sub:s,act:()=>{hwSet('p',i);hwMenu(back);}})),{label:'Back',act:()=>hwMenu(back)}])},
  {label:'Done',sub:'It\'s the same for every horse you ride, wherever you find it',act:back||closeBoard}]);}
