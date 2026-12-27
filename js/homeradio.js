/* ---------- a radio beside the bed ----------
   In every home and every inn room there's a small one on the bedside table (HF.bed in js/homes.js puts it there: hrSet). E beside it, or 1 anywhere in the
   building once it's on, goes to the next station and in the end to off. It has a dial of its own: the bike goes back to whatever it was on when you go out.
     HR.on     what each one's tuned to, by building and floor: {f frequency, n how many times it's been touched}
     HR.live   the one you can hear, HR.at where it is in the world */
const HR={on:{},live:null,at:{x:0,y:0,z:0},bike:null,inn:[],last:null,lt:0,all:[]};
/* b: the room it's drawn in; q,y,z: where on the table, in whatever space b is in; the building isn't known until it's up, so the level keeps it */
function hrSet(b,q,y,z){if(!b.hrL&&!b.hrInn)return;const m=b.m,c=m?m.co:1,s=m?m.si:0,X=q*c+z*s+(m?m.x:0),Z=-q*s+z*c+(m?m.z:0),C=[0xb8442c,0x2f6f74,0xe0ac3c,0x4a6a8a,0x7a3a52][Math.abs(Math.round(X*7+Z*3))%5];
  b.st(7);b.soft(q-.115,y+.006,z-.030,q+.115,y+.142,z+.034,C,.016,.004,.02);b.st(3);b.box(q-.100,y+.022,z+.034,q+.020,y+.126,z+.039,0xe8dcc0,true);b.st(0);for(let k=0;k<5;k++)b.box(q-.092,y+.034+k*.018,z+.039,q+.012,y+.039+k*.018,z+.0405,0x6a5a44,true);b.st(12);b.tube([q+.066,y+.088,z+.034],[q+.066,y+.088,z+.040],.030,.030,14,0xf6efdc,true);b.st(0);b.box(q+.0645,y+.088,z+.0405,q+.0675,y+.114,z+.042,0xc8322a,true);b.st(9);b.tube([q+.066,y+.040,z+.034],[q+.066,y+.040,z+.050],.015,.013,10,0xc8ccd0,true);for(const e of[-.07,.07])b.box(q+e-.008,y,z-.02,q+e+.008,y+.008,z+.02,0x22252a,true);b.tube([q-.09,y+.135,z-.01],[q-.17,y+.40,z-.03],.0028,.0018,4,0xd0d4d8);
  if(b.hrL)(b.hrL.radios||(b.hrL.radios=[])).push({x:X,z:Z,y});else HR.inn.push({x:X,z:Z,y});}
/* which one a spot is: by its building, its floor and its place in the list */
function hrKey(q){if(!q.key){for(const B of HBLD)B.levels.forEach((L,i)=>(L.radios||[]).forEach((r,j)=>{r.key=B.k+'.'+i+'.'+j;r.B=B;r.lv=i;}));}return q.key;}
const hrInn=()=>{const[x,z]=toLocal(INN,FT.x,FT.z);let b=null,bd=1e9;HR.inn.forEach((q,j)=>{q.key='inn.0.'+j;q.B=INN;q.lv=0;const d=Math.hypot(q.x-x,q.z-z);if(d<bd){bd=d;b=q;}});return b;};
const hrName=q=>{const s=HR.on[hrKey(q)];if(!s||!s.f)return'';const n=nearestStation(s.f);return n.i>=0?STATIONS[n.i].name:'';};
function hrSay(q){if(!q)return'';const n=hrName(q);return n?'E: '+n+'. Next station':'E: Put the radio on';}
function hrUse(q){if(!q)return;const k=hrKey(q);if(!k)return;const s=HR.on[k]||(HR.on[k]={f:0,n:0}),i=s.f?nearestStation(s.f).i+1:0;s.f=i<STATIONS.length?STATIONS[i].f:0;s.n++;HR.last=k;HR.lt=performance.now();sfx('indicator-tick',.5);if(!s.f)toast('Radio off');else toast(STATIONS[i].name,STATIONS[i].tag);}
/* the one that's on in the building you're in, nearest first: another floor counts as further off */
function hrTick(){const B=P.foot&&(HM.cur||P.inside===INN&&INN);let b=null,bd=1e9;if(B){const L=B===INN?HR.inn:B.levels.flatMap(L=>L.radios||[]),[x,z]=toLocal(B,FT.x,FT.z);if(B===INN)hrInn();for(const q of L){const s=HR.on[hrKey(q)];if(!s||!s.f)continue;const d=Math.hypot(q.x-x,q.z-z)+(B!==INN&&q.lv!==HM.lv?7:0);if(d<bd){bd=d;b=q;}}}
  if(b!==HR.live){if(b&&!HR.live)HR.bike=radio.freq;if(!b){radio.freq=HR.bike??radio.freq;HR.bike=null;}HR.live=b;radio.dirty=true;}
  if(b){const s=HR.on[b.key];radio.freq=s.f;HR.d=bd;const[X,Z]=toWorld(b.B,b.x,b.z);HR.at.x=X;HR.at.z=Z;}}
const hrNear=()=>{const k=1-smooth(1.2,15,HR.d||0);return(.10+.72*k*k)*(HM.cur&&HR.live&&HR.live.lv!==HM.lv?.45:1);};
/* what you're riding with should be hearing the same thing: the last one touched, over and over in turn */
function hrState(){const K=Object.keys(HR.on);if(!K.length)return null;const k=HR.last&&performance.now()-HR.lt<1500?HR.last:K[HR.q=((HR.q||0)+1)%K.length];return[k,HR.on[k].n,HR.on[k].f];}
function hrHeard(a){if(!Array.isArray(a)||typeof a[0]!=='string'||!/^[a-z0-9]{1,14}\.\d\.\d{1,2}$/.test(a[0])||Object.keys(HR.on).length>90)return;const n=Math.floor(num(a[1],0,1e6,0)),f=num(a[2],0,108,0),s=HR.on[a[0]]||(HR.on[a[0]]={f:0,n:0});if(n>s.n||n===s.n&&f>s.f){s.n=n;s.f=f;}}
