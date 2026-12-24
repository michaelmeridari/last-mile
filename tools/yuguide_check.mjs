/* node tools/yuguide_check.mjs : do the guides' facts agree with the books? Every answer has to be in the pages, no wrong one may be, word for word, on the same page, and no dashes */
import fs from 'node:fs';
const s=fs.readFileSync(new URL('../js/yu/yuguide.js',import.meta.url),'utf8'),cut=s.indexOf('/* ================= the book on its stand');
const {YGB,ygPage,ygIndex}=new Function((cut>0?s.slice(0,cut):s)+';return{YGB,ygPage,ygIndex};')();
let bad=0;const say=(...a)=>{bad++;console.log(...a);};
for(const p in YGB){const B=YGB[p],n={},all=B.pages.map(q=>q[2]).join('\n').toLowerCase();for(const f of B.facts){n[f[0]]=(n[f[0]]||0)+1;const g=ygPage(p,f);if(!g)say(p,f[0],'NOT IN BOOK:',f[3]);if(!f[2].includes('{}'))say('no slot',f[2]);if(f[4].length<3)say('few wrong ones',f[3]);
   for(const w of f[4]){const t=f[2].replace('{}',w);if(all.includes(t.toLowerCase()))say('a wrong one is in the book',t);if(w===f[3])say('same',w);}
   const L=[f[3],...f[4]].map(x=>x.length),m=Math.max(...L.slice(1));if(L[0]>m*1.55+4)say('the right one is much the longest:',f[3],L.join());}
  const seen=new Set();for(const f of B.facts){const k=f[0]+f[1];if(seen.has(k))say('twice',k);seen.add(k);}
  console.log(p,B.facts.length,'facts',JSON.stringify(n),B.pages.length,'pages, longest',Math.max(...B.pages.map(q=>q[2].length)),'words',B.pages.reduce((a,q)=>a+q[2].split(/\s+/).length,0),'index',ygIndex(B).length+'/'+B.index.length);}
/* the plaques: what's on them mustn't answer anything asked at that stop */
{const t=fs.readFileSync(new URL('../js/yu/yupalace.js',import.meta.url),'utf8'),a=t.indexOf('const YPLQ={'),e=t.indexOf('};',a),Q=new Function(t.slice(a,e+2)+'return YPLQ;')();for(const p in YGB)for(const f of YGB[p].facts)for(const[h,x]of Q[f[0]]||[]){const w=(h+' '+x).toLowerCase(),k=f[3].toLowerCase();if(w.includes(k))say('a plaque gives it away:',f[0],f[3],'|',h,x);}
 if(/[\u2013\u2014]/.test(t))say('a dash in yupalace.js');}
if(/[\u2013\u2014]/.test(s))say('a dash');console.log(bad?bad+' to look at':'all agree');process.exit(bad?1:0);
