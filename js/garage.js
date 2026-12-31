/* ---------- a bike that remembers every knock, garages that put it right, and a bank that lends you the money ----------
   P.dmg runs from 0 (like new) to 100 (going nowhere). From 35 it smokes a little, from 65 it smokes a lot
   and loses its puff, and at 100 the engine gives up and Recovery tows you to a garage. */
P.dmg=P.dmg||0;P.loan=P.loan||0;
const dmgWord=()=>{const d=P.dmg;return d<5?'Like new':d<35?'A few scrapes':d<65?'Knocked about, and smoking a bit':d<85?'In a bad way. Get it to a garage':d<100?'On its last legs':'The engine has given up';};
const dmgPower=()=>P.dmg<65?ofGood()?1.04:1:lerp(.86,.45,(P.dmg-65)/35);   /* ofGood: you mended it yourself, less than a day ago (ownfix.js) */
/* it coughs when it's really poorly */
let _cough=0;const engineOk=()=>P.dmg<100&&_cough<=0;
function bikeHurt(n){if(P.inside||P.foot&&n<10)return;const b=P.dmg;P.dmg=clamp(b+n*(.85+Math.random()*.3),0,100);
  if(b<35&&P.dmg>=35&&MSG.step===9){tell('dispatch',[told('smoke')?'Your bike\'s smoking again.':'Is that smoke coming off your bike? Knocks add up. A garage can sort it, and the longer you leave it the slower it\'ll go.'],garageAsk());}
  else if(b<65&&P.dmg>=65&&MSG.step===9)tell('dispatch',['That bike\'s in a bad way. It won\'t pull properly until somebody\'s had a look at it.'],garageAsk());
  if(b<100&&P.dmg>=100)needHelp('Sounds like your engine\'s given up. '+(SUP.r?'There\'s a repair kit in your panniers: H beside the bike. Or ':'')+'£40 and we\'ll come out and get it going again. It\'ll still want a garage after.');}
const garages=()=>SHELLS.filter(s=>s.type==='garage');
function nearestGarage(){let b=null,bd=1e12;for(const s of garages()){const d=Math.hypot(s.fx-P.pos.x,s.fz-P.pos.z)+(landOf(s.x,s.z)!==landOf(P.pos.x,P.pos.z)?3e4:0);if(d<bd){bd=d;b=s;}}return b;}
const garageWay=s=>({name:s.name,type:'garage',x:s.fx,z:s.fz,y:s.y});
function garageAsk(){return[['Where\'s the nearest garage?',()=>{const s=nearestGarage(),w=garageWay(s);MSG.way=w;tell('dispatch',[s.name+', '+(routeDist(w)/1000).toFixed(1)+' km. It\'s on your GPS.']);},'garage'],['It\'ll be fine',null,'garage']];}
function towToGarage(){const s=nearestGarage(),c=COURTS.find(c=>c.s.x===s.x&&c.s.z===s.z);if(P.job&&P.job.at==='hand')P.job.at=P.job.going?'bike':'bay';
  P.cash-=40;ledger('Recovery truck',-40);AB.bike=AB.foot=-1;P.foot=false;lookYaw=lookPitch=0;const x=c?c.cx+s.ox*2:s.fx+s.ox*2.2,z=c?c.cz+s.oz*2:s.fz+s.oz*2.2;P.pos.set(x,surfaceH(x,z,s.y),z);P.yaw=Math.atan2(-s.ox,-s.oz);P.v=0;P.fuel=Math.max(P.fuel,25);P.idx=-1;FT.stair=FT.lx=FT.lz=undefined;trafficFill=true;return s;}

/* ---- the mechanic ---- */
const repairCost=()=>Math.max(10,Math.round((8+P.dmg*1.9)*mePerk()/5)*5);
function garageMenu(){const sh=P.inside,far=Math.hypot(P.pos.x-sh.x,P.pos.z-sh.z)>55,L=[],d=P.dmg;
  if(far){toast('Bring the bike round first. It\'s no good to me over there');return;}
  const work=(to,cost,msg)=>()=>{P.cash-=cost;ledger(msg,-cost);closeBoard();blackout(()=>{P.dmg=to;clockSkip(14);sfx('step-wood',.8);note('Bank','£'+cost+' · '+msg);});};
  if(d<5)L.push({label:'Give it the once over',sub:'Nothing wrong with it that I can see',price:'Free',act:()=>closeBoard()});
  else{const c=repairCost(),p=Math.round(c*.45/5)*5;L.push({label:'Full repair',sub:dmgWord()+'. We\'ll have it like new',price:'£'+c,off:P.cash<c,why:'You can\'t cover that. There\'s a bank in Aldbury',act:work(0,c,'Bike repaired')});
    if(d>40)L.push({label:'Patch it up',sub:'Enough to get you home. It\'ll still look a state',price:'£'+p,off:P.cash<p,why:'You can\'t cover that either',act:work(30,p,'Bike patched up')});
    if(d>=65&&P.cash<p)L.push({label:'Bodge it, on the slate',sub:'We\'ll get it running. You owe us',price:'£'+Math.round(p*1.3),act:work(60,Math.round(p*1.3),'Bodged repair, on the slate')});}
  L.push(...ownFixRow(sh));L.push({label:'For the road',sub:'Jerrycans, repair kits, sandwiches, water',price:'From £2',act:()=>supShop(garageMenu)});
  L.push({label:'Respray',sub:'Any colour you like, as long as we\'ve got it',price:'£60',off:P.cash<60,why:'Not enough cash',act:()=>openMenu('What colour?',nvPaints(BIKECOLS.map(([n,c],i)=>({label:n,sub:i===COOP.col?'That\'s what it is now':'',tag:' ',col:'#fff',off:i===COOP.col,act:()=>{P.cash-=60;ledger('Respray',-60);closeBoard();blackout(()=>{COOP.col=i;try{localStorage.setItem('lm-col',i);}catch(_){}paintOwnBike();note('Bank','£60 · Respray, '+n.toLowerCase());});}}))))});
  if(FLT.own.length>1)L.push({label:'Your bikes',sub:'Leave this one with us and take another',price:'Free',act:()=>myBikesMenu(garageMenu)});
  L.push({label:'Tune the bike',sub:'Acceleration, top speed, braking, handling, turning',price:'From £90',act:()=>tuneMenu()});
  L.push({label:'Change the gauges',sub:'Old clocks or modern screens. Fitted now: '+GAUGES[GAUGE.on].n.toLowerCase(),price:'From £70',act:()=>gaugeMenu()});
  L.push(...bearRow(garageMenu),...nvGarageRow(),...dmGarageRow(),...thGarageRow(),...ykGarageRow());   /* nvextras.js, dmextras.js */
  openMenu(sh.name,L);}

/* ---- the bank: borrow a bit, and a quarter of each delivery goes back until it's cleared ---- */
const LOAN_CUT=.25,LOAN_FEE=1.12,loanMax=()=>200+Math.min(P.rep,16)*50;
/* pay some or all of it from what's in your account: the bank's counter, and the Bank and Homes apps */
function loanPay(all){if(!(P.loan>0))return false;const n=all?Math.ceil(P.loan):50;if(P.cash<n||!all&&P.loan<=50)return false;P.cash-=n;if(all)P.loan=0;else P.loan-=n;ledger(all?'Loan paid off':'Paid towards loan',-n);
  note('Bank',all?'All square. Thank you for banking with us':'£50 off your loan. £'+Math.ceil(P.loan).toLocaleString('en-GB')+' to go');if(all)sfx('delivery-done',.5);return true;}
function bankMenu(nm){nm=nm||'Aldmoor Bank';if(P.loan>0){openMenu(nm,[{label:'Pay it all off',sub:'You owe £'+Math.ceil(P.loan),price:'£'+Math.ceil(P.loan),off:P.cash<Math.ceil(P.loan),why:'You haven\'t got enough in your account',act:()=>{closeBoard();loanPay(true);}},
      {label:'Pay £50 towards it',sub:'',price:'£50',off:P.cash<50||P.loan<=50,why:'Not this time',act:()=>{closeBoard();loanPay(false);}}]);return;}
  const m=loanMax();openMenu(nm+': loans',[100,250,500,1000].map(n=>({label:'Borrow £'+n.toLocaleString('en-GB'),sub:'Pay back £'+Math.round(n*LOAN_FEE).toLocaleString('en-GB')+', a quarter of each delivery at a time',price:'£'+n,off:n>m,why:'We\'d want to see a better reputation first',act:()=>{P.cash+=n;P.loan=Math.round(n*LOAN_FEE);ledger('Loan from '+nm.replace(/^B/,'the B'),n);closeBoard();note('Bank','£'+n+' is in your account. £'+Math.round(P.loan)+' to pay back');}})));}
function loanCut(pay){if(!(P.loan>0))return;const c=Math.min(Math.ceil(P.loan),Math.round(pay*LOAN_CUT));P.cash-=c;P.loan=Math.max(0,P.loan-c);if(P.loan<1)P.loan=0;ledger('Loan repayment',-c);note('Bank','£'+c+' towards your loan. '+(P.loan?'£'+Math.ceil(P.loan)+' to go':'That\'s it paid off'));}
/* skint and no loan: Maud knows a bank */
function skint(){if(P.cash<0&&!P.loan&&MSG.step===9&&!told('bank'))tell('dispatch',['Your account\'s in the red. Aldmoor Bank in the middle of Aldbury does loans, and they take it back a bit at a time out of your pay.'],[['Put it on my GPS',()=>{const s=SHELLS.find(s=>s.type==='bank');if(s)MSG.way={name:s.name,type:'bank',x:s.fx,z:s.fz,y:s.y};},'bank'],['I\'ll earn my way out',null,'bank']]);}

/* ---- bent bits: mirrors droop, the mudguard goes skew, the tank dents and the paint scuffs ---- */
function bendBike(bk,d){const q=Math.round((d||0)/4);if(bk.bentQ===q)return;bk.bentQ=q;const s=bk.soft,k=smooth(12,95,d),k2=smooth(50,100,d);
  s.mirs.forEach((m,i)=>{m.rotation.z=(m.userData.rz??(m.userData.rz=m.rotation.z))+(i?-k2*.55:k*.75);m.position.y=(m.userData.py??(m.userData.py=m.position.y))-(i?k2*.02:k*.045);});
  s.mg.rotation.y=(s.mgY??Math.PI/2)+k*.22;s.mg.position.x=k*.03;s.hl.rotation.y=-k*.30;s.hl.rotation.z=k2*.18;bk.yoke.rotation.z=k*.075;s.ex.rotation.z=k2*.35;s.ex.position.y=(s.exY??.52)-k*.05;
  const DF=s.exY===undefined?17:6,DA=s.exY===undefined?1.35:.9;   /* longer, shallower dents in the smooth old tanks */
  for(const m of[s.tank,s.tail]){const P_=m.geometry.attributes.position,B=m.userData.base||(m.userData.base=P_.array.slice());for(let i=0;i<P_.count;i++){const x=B[i*3],y=B[i*3+1],z=B[i*3+2],n=vnoise(x*DF+40,z*DF+y*DF*.765+40),f=1-k*Math.max(0,n-.36)*DA;P_.setXYZ(i,x*f,y*(1-k*Math.max(0,n-.45)*1.1),z*(1-k*Math.max(0,n-.6)*.3));}P_.needsUpdate=true;m.geometry.computeVertexNormals();}
  const c=bk.baseCol===undefined?bk.bodyMat.color.getHex():bk.baseCol;bk.baseCol=c;bk.bodyMat.color.setHex(c).lerp(_scuff,k*.55);}
const _scuff=new THREE.Color(0x3a3632);
/* an amber engine light on the dash, then a cracked screen */
function dashCracks(D){const d=P.dmg;
  if(d>=50){const r=mulberry(12);D.strokeStyle='rgba(220,230,240,.55)';D.lineWidth=1.6;const n=Math.floor((d-45)/9)+1;for(let i=0;i<n;i++){let x=400+r()*40,y=60+r()*20,a=r()*6.28;D.beginPath();D.moveTo(x,y);for(let k=0;k<6;k++){a+=(r()-.5)*.9;x+=Math.cos(a)*(18+r()*26);y+=Math.sin(a)*(12+r()*20);D.lineTo(x,y);}D.stroke();}}}

/* ---- smoke ---- */
const SMK_N=90,SMK=[];{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(SMK_N*3),3));g.setAttribute('aS',new THREE.BufferAttribute(new Float32Array(SMK_N*3),3));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uL:{value:1}},vertexShader:'attribute vec3 aS;varying vec2 vS;void main(){vS=aS.yz;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(420.,aS.x*900./max(.35,-p.z));gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying vec2 vS;uniform float uL;void main(){vec2 d=gl_PointCoord-.5;float a=smoothstep(.5,.05,length(d))*vS.x;if(a<.004)discard;gl_FragColor=vec4(vec3(vS.y*uL),a);}'});
  const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=6;scene.add(p);SMK.pts=p;for(let i=0;i<SMK_N;i++)SMK.push({t:9,l:1,x:0,y:-500,z:0,vx:0,vy:0,vz:0,d:0});}
let _smi=0;
function smkPuff(x,y,z,vx,vz,dark){const s=SMK[_smi=(_smi+1)%SMK_N];Object.assign(s,{t:0,l:1.3+Math.random()*1.1,x:x+(Math.random()-.5)*.14,y,z:z+(Math.random()-.5)*.14,vx:vx+(Math.random()-.5)*.35,vy:.75+Math.random()*.5,vz:vz+(Math.random()-.5)*.35,d:dark});}
const _smk=new Map();
function smokeFrom(id,d,x,y,z,yaw,v,run,dt){if(d<35||!(run||d>=65))return;let a=(_smk.get(id)||0)+dt*lerp(5,18,smooth(35,100,d))*(run?1:.6);while(a>1){a--;const fx=-Math.sin(yaw),fz=-Math.cos(yaw);smkPuff(x-fz*-.18+fx*-.05,y+.55,z+fx*-.18+fz*-.05,fx*v*.35,fz*v*.35,smooth(45,90,d));}_smk.set(id,a);}
function updateDamage(dt,live){
  if(OWNBIKE){fitTune(OWNBIKE.pk,TUNELV);fitTune(OWNBIKE.fp,TUNELV);}
  if(!dt)return;
  smokeFrom('me',P.dmg,P.pos.x,P.pos.y,P.pos.z,P.yaw,P.v,!P.foot,dt);for(const[id,m]of COOP.mates)smokeFrom(id,m.s.dmg||0,m.x,m.y,m.z,m.yaw,m.s.v,!m.s.foot,dt);
  let any=false;const p=SMK.pts.geometry.attributes.position,a=SMK.pts.geometry.attributes.aS;for(let i=0;i<SMK_N;i++){const s=SMK[i];if(s.t>=s.l){if(a.getY(i)){a.setXYZ(i,0,0,0);any=true;}continue;}any=true;s.t+=dt;const u=s.t/s.l,k=Math.exp(-dt*1.6);s.vx*=k;s.vz*=k;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;p.setXYZ(i,s.x,s.y,s.z);a.setXYZ(i,.16+u*.75,(1-u)*Math.min(1,u*7)*lerp(.44,.74,s.d),lerp(.80,.16,s.d));}
  if(any){p.needsUpdate=a.needsUpdate=true;}SMK.pts.visible=any;SMK.pts.material.uniforms.uL.value=1-FX.night.value*.72;
  if(!live)return;
  /* missing a beat */
  if(_cough>0)_cough-=dt;else if(P.dmg>=72&&P.v>3&&!P.foot&&Math.random()<dt*lerp(.15,.8,(P.dmg-72)/28)){_cough=.18+Math.random()*.4;sfx('step-wood',.25);}
  if((_skT-=dt)<0){_skT=3;skint();tuneTip();visaTip();}
}
let _skT=5;
