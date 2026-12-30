/* ---------- Aldbury: the city round its river ----------
   The streets, the river, the beck, the canal and the parks come from tools/make_map.py (the plan's docs/aldbury-map.py), and the bowl the city lies in from terrain.js
   (cityVale). Here: where the big things stand, where the shops go, the rows of houses along every street. The canal's in js/am/aldcanal.js.
     ALD.at        the sites: {x,z,ox,oz,rot,w,d,y,road,front}; ox,oz points out of the front, y is the street there (or the ground, for the cathedral and the castle)
     aldSpot(...)  the nearest clear plot to a spot on the map, facing one of the city's own streets
     aldTaken(x,z) is it on somebody's plot already? (footprintClear in towns.js asks, so shops keep off as well)
     cityRows()    everything else along the streets, from dice of its own. The shapes are MAKE.vic, MAKE.villa and MAKE.riverhotel in js/am/aldhouses.js
   What the sites look like is in js/aldbury.js. */
const ALD={at:{},plots:[],rows:[]};
const aldP=(x,y)=>[x*1000,-y*1000];
function aldTaken(x,z,m){for(const s of ALD.plots){const dx=x-s.x,dz=z-s.z;if(Math.abs(dx*s.oz-dz*s.ox)<s.w/2+(m||0)&&Math.abs(dx*s.ox+dz*s.oz)<s.d/2+(m||0))return s;}return null;}
const aldWet=(x,z,m)=>{const r=riverAt(x,z);return!!(r&&r.d<r.r.hw+m)||canalD(x,z)<m+9;};
function aldTake(k,s){ALD.plots.push(s);ALD.at[k]=s;s.k=k;return s;}
/* gap: from the pavement's edge to the front wall. o.side: only this side of the road; o.road: only this street; o.flat: how much the street may fall over the plot */
function aldSpot(X,Z,w,d,gap,o){o=o||{};const c=[];
  for(const r of ROADS){if(!r.city||r.cls!=='street'||o.road&&r.name!==o.road)continue;for(let i=3;i<r.n-3;i++){const p=r.pts[i],D=Math.hypot(p.x-X,p.z-Z);if(D<(o.max||420)+60&&!p.br)for(const e of[1,-1]){const q=r.half+gap+d/2,x=p.x-p.tz*e*q,z=p.z+p.tx*e*q;c.push({r,i,p,e,x,z,d:Math.hypot(x-X,z-Z)});}}}
  c.sort((a,b)=>a.d-b.d);
  for(const k of c){if(k.d>(o.max||420))break;const{r,i,p,e,x,z}=k,ox=p.tz*e,oz=-p.tx*e,m=Math.ceil(w/16)+1;if(r.pts.slice(Math.max(0,i-m),i+m+1).some(q=>q.br||Math.abs(q.y-p.y)>(o.flat||.5)))continue;
    let ok=true;for(let u=-w/2-1.5;ok&&u<=w/2+1.51;u+=(w+3)/8)for(let v=-d/2-1.5;ok&&v<=d/2+.01;v+=(d+1.5)/6){const a=x+oz*u+ox*v,b=z-ox*u+oz*v;if(nearRoad(a,b,gap-.6)||aldTaken(a,b,3)||aldWet(a,b,6)||PEDS[0]&&inPoly(a,b,PEDS[0])||!o.park&&PARKS0.some(P=>inPoly(a,b,P))||Math.abs(rawH(a,b)-p.y)>(o.up||2.6))ok=false;}
    if(!ok||SHELL_REQ.some(s=>Math.hypot(s.x-x,s.z-z)<Math.hypot(w,d)/2+(s.hw||14)+5)||COURTS.some(s=>Math.hypot(s.cx-x,s.cz-z)<Math.hypot(w,d)/2+10))continue;
    return{x,z,ox,oz,rot:Math.atan2(ox,oz),w,d,y:p.y,r,p,gap,front:{x:p.x-p.tz*e*(r.half+1.5),z:p.z+p.tx*e*(r.half+1.5)}};}
  return null;}
/* kept open: all of Market Square out to its streets, the ground before the cathedral's doors */
const ALDOPEN=[[[17.0,7.045],[17.222,6.935],[17.231,6.97],[17.231,7.254],[17.175,7.285],[17.09,7.18]],[[16.40,6.36],[16.606,6.345],[16.638,6.50],[16.40,6.48]],
  /* and Castle Brae: grass from Castle Road down to the river, so that the castle and the hotels can see each other */[[17.714,6.915],[17.624,6.975],[17.486,6.768],[17.576,6.708]]].map(polyW);
const PARKS0=MAPDATA.areas.filter(a=>a.type==='park').map(a=>polyW(a.poly));
/* a free-standing one, facing the way it's told */
const aldFree=(k,x,y,w,d,fx,fy)=>{const[X,Z]=aldP(x,y),l=Math.hypot(fx,fy),ox=fx/l,oz=-fy/l;return aldTake(k,{x:X,z:Z,ox,oz,rot:Math.atan2(ox,oz),w,d,y:groundH(X,Z)});};

/* ---- the sites. Called by towns.js before it looks for anybody's plot ---- */
function aldSites(){if(!PLACES.some(p=>p.type==='city'))return;
  aldFree('castle',17.735,7.045,46,40,-.55,-.83);aldFree('cathedral',16.425,6.42,30,64,1,.12);
  const T=(k,x,y,w,d,gap,o)=>{const s=aldSpot(...aldP(x,y),w,d,gap,o);if(s)aldTake(k,s);else console.warn('no plot for '+k);};
  T('hall',17.245,7.315,30,20,8,{road:'Castle Road',max:120,flat:.9});
  T('hospital',16.62,5.80,46,22,8.6,{road:'Muir Crescent',max:260});
  T('stationer',17.03,7.62,10,8.4,4,{road:'Church Street',max:220,flat:.6});
  T('pizza',17.44,7.515,15,11,4,{road:'High Street',max:120,flat:.5});
  /* a row of hotels along the river, both ways from the bridge */
  for(const[k,x,y]of[['hotel1',17.045,6.94],['hotel2',17.10,6.905],['hotel3',17.155,6.875],['hotel4',16.90,7.02],['hotel5',16.80,7.07]])T(k,x,y,30,17,4,{road:'Fen Walk',max:110,flat:.9});
  aldHotels();   /* js/am/aldhouses.js */
  for(const s of ALD.plots)if(s.p)addPad(s.x,s.z,Math.min(s.w,s.d)*.7,s.y);
}
/* where each shop would like to be */
const ALDWANT={garage:aldP(16.12,6.74),fuel:[aldP(15.42,6.72),aldP(18.5,6.36)],club:aldP(16.30,5.63),embassy:aldP(17.30,7.98),tower:aldP(18.08,7.28)};

/* ---- the rows ----
   Each house is as wide as its dice say, and they stand shoulder to shoulder in the middle and in pairs further out. On a bend each turns a little */
function cityRows(){const C=PLACES.find(p=>p.type==='city');if(!C)return;
  const G=new Map(),key=(x,z)=>Math.floor(x/40)+','+Math.floor(z/40),box=(x,z,w,d,ox,oz)=>[x,z,oz,ox,w/2,d/2],
    hit=(A,B,g)=>{const dx=B[0]-A[0],dz=B[1]-A[1];for(const[P,Q]of[[A,B],[B,A]])for(const[ax,az,h]of[[P[2],-P[3],P[4]],[P[3],P[2],P[5]]]){const r=Q[4]*Math.abs(ax*Q[2]-az*Q[3])+Q[5]*Math.abs(ax*Q[3]+az*Q[2]);if(Math.abs(dx*ax+dz*az)>h+r+g)return false;}return true;},
    busy=(B,g)=>{const a=Math.floor(B[0]/40),b=Math.floor(B[1]/40);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of G.get((a+i)+','+(b+j))||[])if(hit(B,o,g))return true;return false;},
    put=B=>{const k=key(B[0],B[1]);let l=G.get(k);if(!l)G.set(k,l=[]);l.push(B);};
  if(CANAL){for(const p of CANAL.pts)if(!(Math.round(p.s/8)%2))plotTake(p[0],p[1],15);for(let u=-90;u<=90;u+=15)for(const v of[-1,1])plotTake(CANAL.basin.x+u,CANAL.basin.z+v*CANAL.basin.hd,14);for(const v of[-40,-20,0,20,40])for(const u of[-1,1])plotTake(CANAL.basin.x+u*CANAL.basin.hw,CANAL.basin.z+v,14);}      /* no trees on the towpath */
  {const P=ALDOPEN[2];for(let x=17480;x<17720;x+=14)for(let z=-6980;z<-6700;z+=14)if(inPoly(x,z,P))plotTake(x,z,11);}      /* nor in the way of the view */
  for(const b of BLDS)if(Math.hypot(b.x-C.x,b.z-C.z)<C.R*1.2)put([b.x,b.z,Math.cos(b.rot),Math.sin(b.rot),b.w/2,b.d/2]);
  const order=['High Street','Bank Street','Fen Walk','Castle Road','Cathedral Road','Academy Street','Church Street','Union Street',"Bishop's Row",'Crown Crescent'],L=ROADS.filter(r=>r.city&&r.cls==='street'),rank=r=>{const k=order.indexOf(r.name);return k<0?99:k;};
  /* the far side of Market Square, where there's no street */
  {const pts=[];for(let z=-7234;z<=-6984;z+=8)pts.push({x:17233.5,z,y:groundH(17237,z)});const q={name:'Market Square',cls:'street',half:0,only:-1,pts};remeasure(q);L.push(q);
   /* warehouses round the canal basin, and cottages beside the locks */
   if(CANAL){const B=CANAL.basin,line=(name,P,only)=>{const pts=[];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8);for(let k=i>1?1:0;k<=n;k++){const x=lerp(a[0],b[0],k/n),z=lerp(a[1],b[1],k/n);pts.push({x,z,y:groundH(x,z)});}}const q={name,cls:'street',half:0,only,pts};remeasure(q);L.push(q);};
     line('Canal Basin',[[B.x-B.hw,B.z+B.hd+17],[B.x+B.hw,B.z+B.hd+17]],1);line('Canal Basin',[[B.x+B.hw+17,B.z+B.hd],[B.x+B.hw+17,B.z-4]],-1);
     const c=[];for(let s=250;s<=1000;s+=16){const i=Math.min(CANAL.pts.length-2,CANAL.pts.findIndex(p=>p.s>=s)),p=CANAL.pts[i],q=CANAL.pts[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]);c.push([p[0]-(q[1]-p[1])/l*-23,p[1]+(q[0]-p[0])/l*-23]);}line('Lockside Cottages',c,-1);}}
  L.sort((a,b)=>rank(a)-rank(b)||(a.name<b.name?-1:a.name>b.name?1:a.len-b.len));
  for(const r of L){let sd=0;for(const c of r.name+Math.round(r.pts[0].x))sd=(sd*31+c.charCodeAt(0))|0;
    for(const side of r.only?[r.only]:[-1,1]){const rand=mulberry(sd+side*7),R=(a,b)=>a+(b-a)*rand();let s=9,run=0;
      while(s<r.len-7){const p=roadAlong(r,s),u=Math.hypot(p.x-C.x,p.z-C.z)/C.R,riv=riverAt(p.x,p.z),front=riv&&riv.d<90&&(r.name==='Bank Street'||r.name==='Fen Walk');
        const inner=u<.40||front&&u<.5||(r.name==='High Street'||r.name==='Church Street'||r.name==='Academy Street')&&u<.5||r.name==='Canal Basin',mid=!inner&&u<.56;
        let kind,w,d,h,gap;const q=rand(),q2=rand(),q3=rand();
        if(inner){kind=q<.07&&!front&&Math.hypot(p.x-17205,p.z+7275)>120?'office':'vic';/* nothing concrete beside the Town Hall */w=kind==='office'?R(20,26):R(10,17);d=R(11.5,13.5);h=kind==='office'?R(14,20):q2<.30?4:q2<.88?3:2;gap=3.15;}
        else if(mid){kind='vic';w=R(8.5,13);d=R(10.5,12);h=q2<.65?2:3;gap=3.15;}
        else{kind=q<.62?'villa':'house';w=kind==='villa'?R(11,15):R(9.5,13);d=kind==='villa'?R(9.5,11):R(7.4,8.6);h=kind==='villa'?2:8;gap=kind==='villa'?7.5:R(7,8.5);}
        const step=w+(inner||mid?0:R(4,9)),m=roadAlong(r,Math.min(r.len,s+w/2)),e0=roadAlong(r,s),e1=roadAlong(r,Math.min(r.len,s+w)),nx=-m.tz*side,nz=m.tx*side,ox=-nx,oz=-nz;
        /* the front corners go on the line, whichever way it bends */
        const o0=r.half+gap,bulge=Math.max(0,((m.x-(e0.x+e1.x)/2)*nx+(m.z-(e0.z+e1.z)/2)*nz)),set=o0+d/2+(inner||mid?0:0),x=m.x+nx*set,z=m.z+nz*set;
        let ok=!m.br&&!e0.br&&!e1.br;const B=box(x,z,w,d,ox,oz);let hi=-1e9,lo=1e9,fr=-1e9;
        for(let i=0;ok&&i<=4;i++)for(let j=0;ok&&j<=3;j++){const a=(i/4-.5)*w,b=(j/3-.5)*d,X=x+oz*a+ox*b,Z=z-ox*a+oz*b;
          if(nearRoad(X,Z,j===3?2.4:1.5)||aldTaken(X,Z,inner?1.2:5)||aldWet(X,Z,r.name==='Bank Street'||r.name==='Fen Walk'?34:16)||PARKS0.some(P=>inPoly(X,Z,P))||ALDOPEN.some(P=>inPoly(X,Z,P))||PADS_NEAR(X,Z,1.5))ok=false;
          else{const g=groundH(X,Z);hi=Math.max(hi,g);lo=Math.min(lo,g);if(j===3)fr=Math.max(fr,g);}}
        if(ok&&(hi-lo>4||busy(B,-.04)||!plotFree(x,z,Math.min(w,d)*.45)||SHELL_REQ.some(q=>Math.hypot(q.x-x,q.z-z)<(q.hw||SHW)/2+Math.hypot(w,d)/2+6)))ok=false;
        if(!ok){s+=2.5;run=0;continue;}
        put(B);plotTake(x,z,Math.min(w,d)*.55);const yard=inner||mid,floor=Math.max(fr+.1,hi-.35,m.y+(yard?(r.pave?.18:.02):0)),b=building(x,z,w,d,kind==='vic'?3.9+h*3.2+3:kind==='villa'?10:h,Math.atan2(ox,oz),false,floor-.2,kind);
        Object.assign(b,{fd:floor-lo+1.5,x0:x,z0:z,city:true,fl:h,shop:inner&&!(front&&q3<.55)||mid&&q3<.22,seed:q3,run:run++,side});ALD.rows.push(b);
        b.lapse=roadAlong(r,Math.max(0,s-6)).br?1:0;s+=step+(yard?.02:0);}
    }}
  /* behind the busiest streets there's a second row: workshops and back houses, their fronts to the yards */
  for(const f of ALD.rows.slice()){if(f.kind!=='vic'||Math.hypot(f.x-C.x,f.z-C.z)>C.R*.40)continue;const r=mulberry(Math.floor(f.x*7+f.z*13)),q=r();if(q<.16)continue;const ox=Math.sin(f.rot),oz=Math.cos(f.rot),w=f.w-.3-r()*2.2,d=8+r()*3.5,back=f.d/2+7+r()*7+d/2,x=f.x-ox*back,z=f.z-oz*back,B=box(x,z,w,d,-ox,-oz);let ok=!busy(B,.4)&&plotFree(x,z,Math.min(w,d)*.45),hi=-1e9,lo=1e9;
    for(let i=0;ok&&i<=2;i++)for(let j=0;ok&&j<=2;j++){const X=x+oz*(i/2-.5)*w+ox*(j/2-.5)*d,Z=z-ox*(i/2-.5)*w+oz*(j/2-.5)*d;if(nearRoad(X,Z,9)||aldTaken(X,Z,5)||aldWet(X,Z,20)||PARKS0.some(P=>inPoly(X,Z,P))||ALDOPEN.some(P=>inPoly(X,Z,P))||PADS_NEAR(X,Z,2))ok=false;else{const g=groundH(X,Z);hi=Math.max(hi,g);lo=Math.min(lo,g);}}
    if(!ok||hi-lo>3||SHELL_REQ.some(q=>{const u=(x-q.x)*q.oz-(z-q.z)*q.ox,v=(x-q.x)*q.ox+(z-q.z)*q.oz;return Math.abs(u)<(q.hw||9)+w/2+4&&v<(q.hd||9)+12&&v>-(q.hb||9)-d/2-6;}))continue;
    put(B);plotTake(x,z,Math.min(w,d)*.55);const fl=r()<.55?1:r()<.7?2:0,b=building(x,z,w,d,3.9+fl*3.2+3,f.rot+Math.PI,false,hi-.3,'vic');Object.assign(b,{fd:hi-lo+1.5,x0:x,z0:z,city:true,fl,shop:false,back:true,seed:r()});ALD.rows.push(b);}
  /* the ends of each row know it (a gable wall with windows in it, or a turret on the corner): e0 at the start of its front (its left, seen from the street), e1 at the other */
  const near=(b,s)=>{const c=Math.cos(b.rot),n=Math.sin(b.rot),u=s*(b.w/2+1.2),x=b.x+u*c,z=b.z-u*n;for(const o of ALD.rows){if(o===b||Math.abs(o.x-x)>24||Math.abs(o.z-z)>24)continue;const C=Math.cos(o.rot),S=Math.sin(o.rot),dx=x-o.x,dz=z-o.z;if(Math.abs(dx*C-dz*S)<o.w/2+.6&&Math.abs(dx*S+dz*C)<o.d/2+.6)return true;}return false;};
  for(const b of ALD.rows){b.e0=!near(b,-1);b.e1=!near(b,1);}}
/* for the files that stand on the sites: the paving in front, and the floor */
const aldGy=k=>{const s=ALD.at[k]||{x:17000,z:-6000,ox:0,oz:1,y:30};return{x:s.x,z:s.z,ox:s.ox,oz:s.oz,gy:s.y+.15,y:s.y+.45};};
const aldHall=()=>{const a=aldGy('hall');a.y=a.gy+.56;return a;};
const aldHallCar=()=>{const s=ALD.at.hall||aldGy('hall'),u=17;return[s.x+s.oz*u+s.ox*3,s.z-s.ox*u+s.oz*3,Math.atan2(-s.ox,-s.oz)];};
/* where the statue stands: between Market Square's bandstand and the end of Fen Bridge, facing the bridge (js/aldstatue.js) */
const ALDSTAT={x:17112,z:-7118,ox:-.62,oz:.785};
