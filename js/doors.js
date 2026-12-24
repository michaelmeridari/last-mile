/* ---------- deliveries round the corner ----------
   Jobs come in three sizes: local (to a counter or somebody's front door in the same town), national (another depot in the same country) and
   international (over a border you've the papers for). jobs.js puts them on the board.
     DOORS()        every counter a parcel can go to, always in the same order, so a mate's game knows which one you mean
     HOMESIN(t)     front doors round a depot's town, up to 24, from the lists of buildings, so they're the same for everybody
     jobPlace(i)    towns first, then counters from 1000, then front doors from 2000 (a hundred to a town); jobPlaceI(d) the other way round
     jobScope(l,k)  where a job of that size can go from depot l
     doorHere(j)    you're standing at the counter this parcel is for */
let _doors=null;
function DOORS(){if(_doors)return _doors;const T=new Set(['cafe','games','garage','bank','hotel','bikes','embassy']),L=[];
  for(const s of SHELLS){if(!T.has(s.type)||s.loc&&s.loc.type==='services')continue;const p=placeList().find(p=>Math.hypot(p.x-s.x,p.z-s.z)<2&&p.name.startsWith(s.name));if(!p)continue;L.push({name:p.name,type:'door',x:p.way.x,z:p.way.z,y:p.way.y,sh:s,land:landOf(s.x,s.z)});}
  return _doors=L.sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:a.x-b.x);}
const _homesIn=new Map(),DVIA=['Via della Fontana','Via dei Gatti','Vicolo Stretto','Via del Pane','Salita dei Fichi','Via della Nonna','Vicolo del Sale','Via dei Pescatori'];
function HOMESIN(t){let L=_homesIn.get(t);if(L)return L;_homesIn.set(t,L=[]);const c=landOf(t.x,t.z),r=mulberry(9001+towns.indexOf(t)*17),set=c==='dalmalio'?DMBLD:c==='tortanya'?TTBLD:c==='altanuur'?ALBLD:c==='yunhai'?YUBLD:BLDS;
  const all=set.filter(B=>Math.abs(B.x-t.x)<1500&&Math.abs(B.z-t.z)<1500),near=all.filter(B=>!B.shop&&/^(house|low|chalet|mcot)$/.test(B.kind||B.k||'house')&&Math.hypot(B.x-t.x,B.z-t.z)>70&&landOf(B.x,B.z)===c&&towns.every(o=>o===t||Math.hypot(o.x-B.x,o.z-B.z)>Math.hypot(t.x-B.x,t.z-B.z)));
  for(let n=0;n<700&&L.length<24&&near.length;n++){const B=near[Math.floor(r()*near.length)],sn=Math.sin(B.rot),cs=Math.cos(B.rot),x=B.x+sn*(B.d/2+1.1),z=B.z+cs*(B.d/2+1.1),no=1+Math.floor(r()*88),sk=r();
    if(L.some(a=>Math.hypot(a.x-x,a.z-z)<45))continue;const q=roadAt(x+sn*3,z+cs*3);if(!q||!q.r||q.d>16||/^(motorway|slip|dual|track|ferry)$/.test(q.r.cls))continue;
    if(all.some(o=>{if(o===B)return false;const dx=x-o.x,dz=z-o.z;if(Math.abs(dx)+Math.abs(dz)>60)return false;const a=Math.sin(o.rot||0),b=Math.cos(o.rot||0);return Math.abs(dx*b-dz*a)<o.w/2+.6&&Math.abs(dx*a+dz*b)<o.d/2+.6;}))continue;
    const S=c==='aldmoor'?PZ_STREET:c==='norvale'?PZ_STREETN:null,st=S?S[Math.floor(sk*S.length)]:q.r.name&&!/^[A-Z]+\d/.test(q.r.name)?q.r.name:c==='dalmalio'?DVIA[Math.floor(sk*DVIA.length)]:t.name+' road',nm=c==='dalmalio'?st+' '+no:no+' '+st;if(L.some(a=>a.name===nm))continue;
    const a={name:nm,type:'home',x,z,y:B.y,yaw:B.rot+Math.PI,t};LOC_ON_NET.set(a,locate(x+sn*3,z+cs*3));L.push(a);}
  return L;}
const jobPlace=i=>i>=2000?towns[Math.floor(i/100)-20]&&HOMESIN(towns[Math.floor(i/100)-20])[i%100]:i>=1000?DOORS()[i-1000]:towns[i],jobPlaceI=d=>d.type==='home'?2000+towns.indexOf(d.t)*100+HOMESIN(d.t).indexOf(d):d.type==='door'?1000+DOORS().indexOf(d):towns.indexOf(d);
function jobScope(l,k){const c=landOf(l.x,l.z),far=x=>['altanuur','yunhai'].includes(landOf(x.x,x.z));
  if(k==='local'){let H=HOMESIN(l);{const n=H.filter(h=>netDist(l,h)<2600);H=n.length>3?n:[...H].sort((a,b)=>netDist(l,a)-netDist(l,b)).slice(0,8);}const D=DOORS().filter(d=>d.land===c&&Math.hypot(d.x-l.x,d.z-l.z)<2600&&Math.hypot(d.x-l.x,d.z-l.z)>90);return H.length&&(Math.random()<.65||!D.length)?H:D;}
  if(k==='national')return towns.filter(x=>x!==l&&landOf(x.x,x.z)===c);
  const L=towns.filter(x=>landOf(x.x,x.z)!==c&&!visaBars(x.x,x.z)),N=L.filter(x=>!far(x));return N.length&&!far(l)&&Math.random()>.2?N:L;}
function doorHere(j){const d=j.dest,s=d&&d.sh;if(d&&d.type==='home')return !P.inside&&Math.hypot(FT.x-d.x,FT.z-d.z)<2.8;if(!s||!P.inside)return false;if(s.unit)return P.inside===s.unit&&mallSpot()===s.type;if(P.inside!==s)return false;return s.type==='hotel'?(FT.y||0)-s.y<1.5:s.type==='bikes'||roomSpot()==='counter';}
const DOORSAY={cafe:['"Oh, lovely. That\'s the good teaspoons."','"Put it by the cakes. Not on the cakes."'],games:['"Is it the thing? It\'s the thing!"','"We\'ve been refreshing the tracking page. You\'re very lifelike."'],garage:['"That\'ll be the part we said we had."','"Pop it on the bench. The clean bit. Good luck."'],bank:['"We\'ll need you to sign here, here and somewhere else."','"Excellent. Straight into a drawer."'],hotel:['"Room service in reverse. How novel."','"I\'ll see they get it. Eventually."'],bikes:['"You brought that on that? Respect."','"Careful, it\'s for the window."'],embassy:['"This has been expected. Not by me."','"Thank you. It will be stamped."']};
const HOMESAY=['"Oh! I\'d given up. I\'d made my peace with it."','"Is it heavy? It looked lighter on the website."','"You\'re the first person I\'ve spoken to today. Lovely. Goodbye."','"Sign? I haven\'t a pen. Have you a pen? Keep the pen."','"That\'ll be for next door. No, it\'s me. I am next door."','"Quick, before he sees it. It\'s for his birthday."','"The dog\'s been watching for you since Tuesday."','"Ta. Mind the step. Everybody finds the step."'];
function doorGive(){const j=P.job,d=j.dest,s=d.sh,m=PARCELS.get('me');if(m){unhang(m);PARCELS.delete('me');}j.at='shelf';deliver();toast(d.name,pick(s?DOORSAY[s.type]:HOMESAY));}
/* whoever's waiting on their step for a parcel of mine or a mate's */
const DSTEP=new Map();let _dst=0;
{const f=updateCargo;updateCargo=function(){f();const now=performance.now();if(now-_dst<250)return;_dst=now;const want=new Set(),add=j=>{const d=j&&!j.shift&&j.dest;if(d&&d.type==='home'&&j.at!=='shelf'&&Math.hypot(d.x-bodyX(),d.z-bodyZ())<200)want.add(d);};add(P.job);for(const s of COOP.peers.values())add(s.job);
  for(const[d,g]of DSTEP)if(want.has(d))g.userData.t=now;else if(now-g.userData.t>7000){scene.remove(g);DSTEP.delete(d);}
  for(const d of want)if(!DSTEP.has(d)){const g=new THREE.Group(),r=mulberry(shiftHash(d.name+d.t.name));g.position.set(d.x,surfaceH(d.x,d.z),d.z);g.rotation.y=d.yaw+Math.PI;standing([look(r,{x:0,y:0,z:0,yaw:Math.PI,pose:2,size:1})],g,false);const p=new THREE.Mesh(new THREE.PlaneGeometry(5,5).rotateX(-Math.PI/2),poolMat);p.position.y=.06;p.renderOrder=2;g.add(p);g.userData.t=now;scene.add(g);DSTEP.set(d,g);}};}
