/* ================= cars that stop: the airport, the picnic areas and the filling stations =================
   They're the ordinary traffic. One that comes by with a place free may slow down, indicate, turn in, stop there a while, and wait for a gap before it goes on.
   A site: {k,r,e (the way along r that has it on the left),a (metres along r where the way in leaves the lane),to (where the way out is back in it),x,z (the furthest place in it),berths,first}
   A berth: {in,out,who,t:[shortest,longest stay]}. in, out: CLP.way(points), the line the front wheels take. first: no overtaking, so the front one fills first and leaves first
   v.call={S,b,st: 0 coming, 1 driving in, 2 stopped, 3 driving out,d: metres along the line}. js/traffic.js asks callDrive before it drives anybody itself. */
const CLP={S:null,near:[],t:-9,seed:0,
  /* corners rounded off: points [x,z] or [x,z,radius]. Then every half metre: where, and how fast you'd care to take it */
  way(L){const P_=[];L.forEach((p,i)=>{const a=L[i-1],c=L[i+1];if(!p[2]||!a||!c){P_.push([p[0],p[1]]);return;}let ux=a[0]-p[0],uz=a[1]-p[1],wx=c[0]-p[0],wz=c[1]-p[1];const lu=Math.hypot(ux,uz),lw=Math.hypot(wx,wz);ux/=lu;uz/=lu;wx/=lw;wz/=lw;const co=clamp(ux*wx+uz*wz,-.999,.999),h=Math.acos(co)/2,t=Math.min(p[2]/Math.tan(h),lu*.5+.01*lu,lw*.95),R=t*Math.tan(h),bx=ux+wx,bz=uz+wz,bl=Math.hypot(bx,bz)||1,D=R/Math.sin(h),cx=p[0]+bx/bl*D,cz=p[1]+bz/bl*D,a0=Math.atan2(p[1]+uz*t-cz,p[0]+ux*t-cx);let da=Math.atan2(p[1]+wz*t-cz,p[0]+wx*t-cx)-a0;da=Math.atan2(Math.sin(da),Math.cos(da));for(let k=0;k<=12;k++){const q=a0+da*k/12;P_.push([cx+Math.cos(q)*R,cz+Math.sin(q)*R]);}});
    const X=[],Z=[];let left=0;for(let i=1;i<P_.length;i++){const a=P_[i-1],b=P_[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-6)continue;let d=left;for(;d<l;d+=.5){X.push(lerp(a[0],b[0],d/l));Z.push(lerp(a[1],b[1],d/l));}left=d-l;}const n=X.length,V=[];
    for(let i=0;i<n;i++){const a=Math.max(0,i-3),b=Math.min(n-1,i+3),h1=Math.atan2(Z[i]-Z[a],X[i]-X[a]),h2=Math.atan2(Z[b]-Z[i],X[b]-X[i]),q=i>a&&b>i?Math.abs(Math.atan2(Math.sin(h2-h1),Math.cos(h2-h1)))/((b-a)*.25):0;V.push(q>.004?Math.sqrt(1.7/q):25);}
    return{X,Z,V,n,len:(n-1)*.5};},
  at(W,d,o){const f=clamp(d/.5,0,W.n-1.001),i=Math.floor(f),t=f-i;o.x=lerp(W.X[i],W.X[i+1],t);o.z=lerp(W.Z[i],W.Z[i+1],t);return o;},
  add(S,berths){S.berths=berths;const q=CLP.at(berths[0].in,berths[0].in.len,{});S.x=q.x;S.z=q.z;CLP.S.push(S);}};
/* the outside lane of that road, and how far the edge of it is from there */
const clLane=r=>{const L=LANES[r.cls];return L&&L.length?L[L.length-1]:0;};
function clBuild(){CLP.S=[];
  for(const S of RESTS){const l=clLane(S.r);if(!l)continue;const E_=S.LB+S.LT,off=l-S.half,thr=S.big?2.6:2.0,at=(u,v)=>{const p=RS.up(S,u,v);return[p.x,p.z];},vz=z=>S.W+S.zE-z,In=(to)=>{const o=[];for(let u=-E_-6;u<=to;u+=1)o.push(at(u,lerp(off,thr,smooth(-E_+1,-S.LB+3,u))));return o;},Out=(from,v0,w)=>{const o=[];for(let u=from;u<=E_+8;u+=1)o.push(at(u,lerp(lerp(v0,thr,smooth(from,from+w,u)),off,smooth(S.LB-3,E_-1,u))));return o;},
      site={k:S.k,r:S.r,e:S.e,a:S.s-S.e*(E_+6),to:S.s+S.e*(E_+8),p:S.fuel?.45:.3,Y:S.Y,hold:S.LB-6,first:!!S.fuel,E_};
    /* too near a roundabout or the end of its road to turn in and out of */if(Math.min(site.a,site.to)<12||Math.max(site.a,site.to)>S.r.len-12)continue;
    let B;if(S.fuel){/* up to the left of a pump, nose to the shop, then round behind the pumps and back out */const zt=vz(thr),q=(x,z,R)=>{const p=at(x,vz(z));return R?[p[0],p[1],R]:p;};B=[[4.3,17.5],[-9.7,-.4]].map(([x,x2])=>({in:CLP.way([...In(x-9),q(x,zt,5.6),q(x,1.2)]),out:CLP.way([q(x,1.2),q(x,-4.1,5),q(x2,-4.1,4.4),q(x2,zt,5.6),...Out(x2+9,thr,1)]),t:[22,60]}));}
    else{const lim=S.LB-6-Math.max(0,(S.car||0)-1)*6.6-(S.car?9:5),v=S.W-1.35;B=[];for(let u=-S.LB+17;u<=Math.max(lim,-S.LB+17)&&B.length<3;u+=7){const o=In(u-14);for(let k=u-13;k<=u;k++)o.push(at(k,lerp(thr,v,smooth(u-13,u-2,k))));B.push({in:CLP.way(o),out:CLP.way(Out(u,v,12)),t:[60,190]});}B.reverse();}
    CLP.add(site,B);}
  clHolds();}
/* the airport, once Dalmalio's there: in off the D1, round to the left, along the front of the hall, and back */
function clAir(){if(typeof airWay!=='function')return;CLP.air=true;const A=airWay();if(!A)return;CLP.add(A,[14,24,34].reverse().map(d=>({in:CLP.way([...A.L,[A.X-24,A.Z,6],[A.X-24,A.T,7],[A.X-24+d,A.T]]),out:CLP.way([[A.X-24+d,A.T],[A.X+24,A.T,7],[A.X+24,A.Z,6],...A.O]),t:[14,45]})));clHolds();}
/* where on the way out they stop and look: the last spot that's clear of the lane */
function clHolds(){for(const S of CLP.S)for(const b of S.berths){if(b.hold!==undefined)continue;let i=b.out.n-1;const l=clLane(S.r)-1.9;for(;i>0;i--){const w=roadAt(b.out.X[i],b.out.Z[i],S.Y),p=roadPointAt(S.r,S.to),far=Math.hypot(b.out.X[i]-p.x,b.out.Z[i]-p.z);if(w&&w.r===S.r?w.d>S.r.half+(S.k==='air'?1.2:.9):far>40)break;}b.hold=Math.max(0,i*.5);}}
/* somebody in the way of the front of it? o: a car's boxes, or anybody on two wheels or two feet */
const _clq={x:0,z:0},_clp={x:0,z:0};
function clFree(S,b,users){if(b.who&&b.who.on&&b.who.call&&b.who.call.b===b)return false;const q=CLP.at(b.in,b.in.len,_clq);for(const u of users)if(Math.hypot(u.x-q.x,u.z-q.z)<4.5)return false;if(P.foot&&Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<4.5)return false;return true;}
function clBerth(S,users){if(!S.first)return S.berths.filter(b=>clFree(S,b,users)).sort(()=>rnd()-.5)[0];/* front to back: as far up as you can get */let g=null;for(let i=S.berths.length-1;i>=0;i--){if(!clFree(S,S.berths[i],users))break;g=S.berths[i];}return g;}
function callsTick(users,px,pz,now){if(!CLP.S)clBuild();if(now-CLP.t>1){CLP.t=now;if(!CLP.air)clAir();CLP.near=CLP.S.filter(S=>Math.abs(S.x-px)<T_FAR&&Math.abs(S.z-pz)<T_FAR);
    /* and somebody's usually there already when you come over the hill */for(const S of CLP.near){const d=Math.hypot(S.x-px,S.z-pz);if(d<420||d>1500||rnd()>.10||mateNear(S.x,S.z,420))continue;const b=clBerth(S,users);if(!b)continue;const v=traffic.find(v=>v.on&&!v.net&&!v.call&&clFits(v)&&Math.hypot(v.mesh.position.x-px,v.mesh.position.z-pz)>950&&!mateNear(v.mesh.position.x,v.mesh.position.z,950)&&landOf(v.mesh.position.x,v.mesh.position.z)===landOf(S.x,S.z));if(!v)continue;const e=clEdge(S);if(!e)continue;v.e=e;v.dir=S.e;v.s=S.to;v.next=v.nx2=v.jp=v.go=v.box=null;v.lane=v.lt=v.ln=clLane(S.r);v.laneIx=(LANES[S.r.cls]||[0]).length-1;v.rx=undefined;v.speed=0;wheelsOf(v);v.call={S,b,st:2,d:b.in.len,w:rr(...b.t)};b.who=v;clPose(v,b.in,b.in.len,0,1);planNext(v);}}
  for(const S of CLP.near)for(const v of traffic){if(!v.on||v.net||v.call||v.ask===S||!v.e||v.e.r!==S.r||v.dir!==S.e)continue;const to=(S.a-v.s)*S.e;if(to<30+v.speed*2||to>70+v.speed*4)continue;v.ask=S;if(!clFits(v)||rnd()>S.p||Math.abs(v.lane-clLane(S.r))>.4)continue;const b=clBerth(S,users);if(b&&clEdge(S)){v.call={S,b,st:0,d:0,w:0};b.who=v;}}}
const clFits=v=>!v.truck&&!v.rural&&!v.trailer&&v.halfLen<2.9,clOn=(e,S)=>e.r===S.r&&Math.min(e.s0,e.s1)<S.to-1&&Math.max(e.s0,e.s1)>S.to+1,clEdge=S=>{for(const q of nearEdges)if(clOn(q.e,S))return q.e;return null;};
/* coming up to it: down to a sensible speed by the time the front wheels turn */
function callSlow(v){const c=v.call,to=(c.S.a-v.s)*c.S.e-v.fa,m=c.S.k==='air'?6.5:c.S.E_>50?12:8.5;return Math.sqrt(m*m+3.4*Math.max(0,to));}
/* the front wheels are on the line at d, and the back ones follow */
function clPose(v,W,d,dt,set){const q=CLP.at(W,d,_clq),mp=v.mesh.position;if(set||v.rx===undefined){const p=CLP.at(W,d>2?d-2:d+2,_clp),l=(d>2?1:-1)/(Math.hypot(q.x-p.x,q.z-p.z)||1);v.rx=q.x-(q.x-p.x)*l*v.wb;v.rz=q.z-(q.z-p.z)*l*v.wb;}
  const F=Math.hypot(q.x-v.rx,q.z-v.rz)||1,ux=(q.x-v.rx)/F,uz=(q.z-v.rz)/F;v.rx=q.x-ux*v.wb;v.rz=q.z-uz*v.wb;const p=CLP.at(W,d+.8,_clp),tx=p.x-q.x,tz=p.z-q.z;v.st=lerp(v.st||0,clamp(-Math.atan2(tz*ux-tx*uz,tx*ux+tz*uz),-.6,.6),set?1:Math.min(1,dt*8));
  mp.x=q.x-ux*v.fa;mp.z=q.z-uz*v.fa;v.yaw=Math.atan2(-ux,-uz);const h=v.halfLen*.7,y0=set?v.call.S.Y:mp.y,ya=surfaceH(mp.x+ux*h,mp.z+uz*h,y0),yb=surfaceH(mp.x-ux*h,mp.z-uz*h,y0),k=set?1:1-Math.exp(-dt*10);mp.y+=((ya+yb)/2-.02-mp.y)*k;v.mesh.rotation.set(lerp(v.mesh.rotation.x,Math.atan2(ya-yb,2*h),set?1:Math.min(1,dt*6)),v.yaw,0);v.mesh.visible=true;}
function callDrive(v,dt,users){const c=v.call,S=c.S,b=c.b;
  if(c.st===0){if(v.e.r!==S.r||v.dir!==S.e){v.call=null;return false;}if((S.a-v.s)*S.e>v.fa)return false;/* changed their mind: too fast, or somebody's just taken the place */if(v.speed>16||Math.abs(v.lane-clLane(S.r))>.9){v.call=null;return false;}c.st=1;c.d=Math.max(0,(v.s-S.a)*S.e+v.fa);v.next=v.nx2=v.jp=v.go=v.box=null;v.pb=v.red=false;v.blk=null;}
  if(c.st===2){v.speed=0;v.sig=0;v.stuck=0;c.w-=dt;if(c.w>0)return true;/* nobody drives off through the one in front */if(S.first){const i=S.berths.indexOf(b);for(let k=0;k<i;k++){const w=S.berths[k].who;if(w&&w.on&&w.call&&w.call.b===S.berths[k]&&w.call.st<3){c.w=2;return true;}}}c.st=3;c.d=0;c.go=false;}
  const W=c.st===1?b.in:b.out,end=W.len;let t=9;{const i=Math.floor(c.d*2);for(let k=0;k<44;k+=2){const m=W.V[Math.min(W.n-1,i+k)];t=Math.min(t,Math.sqrt(m*m+3.2*k*.5));}}
  if(c.st===3&&c.go&&c.d>b.hold+4)t=Math.max(t,W.V[Math.min(W.n-1,Math.floor(c.d*2))]>20?15:t);
  if(c.st===1)t=Math.min(t,Math.sqrt(2.6*Math.max(0,end-c.d)));
  const mp=v.mesh.position,fx=-Math.sin(v.yaw),fz=-Math.cos(v.yaw),block=(x,z,ox,oz,hl,hw,sp,y)=>{const rx=x-mp.x,rz=z-mp.z,al=rx*fx+rz*fz,lt=rx*fz-rz*fx;if(al<0||al>22||Math.abs(y-mp.y)>3)return;const co=Math.abs(ox*fx+oz*fz),si=Math.sqrt(Math.max(0,1-co*co)),g=al-v.halfLen-co*hl-si*hw;/* measured from the line, not from straight ahead */const q=CLP.at(W,Math.min(end,c.d+Math.max(0,al-v.fa)),_clp),of=Math.abs((x-q.x)*fz-(z-q.z)*fx);if(of>v.halfWid+co*hw+si*hl+.25)return;t=Math.min(t,g<1.2?0:Math.max(0,sp*(ox*fx+oz*fz))+(g-1.2)*.8);};
  for(const u of users)block(u.x,u.z,u.fx,u.fz,u.hl||(u.v?1:.4),u.hw||.4,u.v,u.y);if(P.foot)block(P.pos.x,P.pos.z,-Math.sin(P.yaw),-Math.cos(P.yaw),1.1,.45,0,P.pos.y);
  /* you're standing in the road */if(t<.05&&c.jam>5&&(c.hk=(c.hk||0)-dt)<0&&Math.hypot(P.foot?FT.x-mp.x:P.pos.x-mp.x,P.foot?FT.z-mp.z:P.pos.z-mp.z)<9){c.hk=7;sfxAt('car-horn',.5,mp.x,mp.y+1,mp.z,.7);}
  if(!(c.jam>14))for(let q=0;q<_nO;q++){const o=_O[q];if(o===v||!o.on||Math.abs(_X[q]-mp.x)>26||Math.abs(_Z[q]-mp.z)>26)continue;if(o.call&&o.call.st!==2&&(o.jamO===v))continue;for(let i=0;i<o.bn;i++){const B=o.bx[i];block(B.x,B.z,B.fx,B.fz,B.hl,B.hw,o.speed,o.mesh.position.y);}}
  /* out again: wait for a gap */
  if(c.st===3&&!c.go){const to=b.hold-c.d;if(to<v.speed*.6+.4){const p=roadPointAt(S.r,S.to),tx=p.tx*S.e,tz=p.tz*S.e,L=clLane(S.r),q=CLP.at(W,b.hold,_clp),ex=q.x,ez=q.z;let ok=true;const see=(x,z,sp,hl)=>{const rx=x-ex,rz=z-ez,al=rx*tx+rz*tz,lt=rx*tz-rz*tx;if(Math.abs(lt)<7&&al>-(sp*4.2+9+hl)&&al<(sp<3?14:22)&&sp>.3)ok=false;};
      for(let i=0;i<_nO;i++){const o=_O[i];if(o!==v&&o.on&&!(o.call&&o.call.st>0)&&o.e&&o.e.r===S.r&&o.dir===S.e)see(_X[i],_Z[i],o.speed,o.halfLen);}for(const u of users)if(u.v>1)see(u.x,u.z,u.v,1);if(ok)c.go=true;}
    if(!c.go)t=Math.min(t,Math.sqrt(3*Math.max(0,to)));}
  v.speed+=clamp(t-v.speed,-7*dt,2.2*dt);if(v.speed<.02&&t<.02)v.speed=0;c.jam=v.speed<.2?(c.jam||0)+dt:c.jam>14&&c.jam<17?c.jam+dt:0;
  v.sig=c.st===1?(end-c.d>8?1:0):c.d<4||c.d>b.hold-14&&!c.go?(S.k==='air'?1:-1):0;c.d+=v.speed*dt;
  if(c.st===1&&end-c.d<.12){c.d=end;c.st=2;c.w=rr(...b.t);v.speed=0;}
  if(c.st===3&&c.d>=end-.05){/* back on the road, as if nothing had happened */v.e=clEdge(S)||v.e;v.s=S.to-S.e*v.fa;v.lane=v.lt=v.ln=clLane(S.r);v.laneIx=(LANES[S.r.cls]||[0]).length-1;v.tg=undefined;v.call=null;v.next=v.nx2=v.jp=null;planNext(v);clPose(v,W,end,dt);return true;}
  clPose(v,W,c.d,dt);v.s=clamp((c.st===1?S.a:S.to-S.e*(end-c.d)),Math.min(v.e.s0,v.e.s1),Math.max(v.e.s0,v.e.s1));return true;}
