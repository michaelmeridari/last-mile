/* ---------- the line to Portamare: what's built along it ----------
   Track, arches, the iron bridge over the S1, telegraph poles, fences, signals. Where it runs is js/am/rail2.js, and the stations and trains are the other
   line's (railway.js, train.js). Everything's put up in lengths, as you come near. */
const LOOP2=[RUN2.meet-LOOP_L-112,RUN2.meet+LOOP_L+112],R2G=new Map(),r2Key=(x,z)=>Math.floor(x/60)+','+Math.floor(z/60);
if(RAIL2.len){const L=RAIL2.pts,N=L.length-1,B0=RAIL2.base,near=(p,o,fn)=>soon({x:p.x,z:p.z,r:o.r||2400,must:o.must||150},fn),dalm=x=>x>WB.x1-300;
  /* the rails */
  for(let s=4;s<RAIL2.len-4;s+=350){const a=B0+s,e=B0+Math.min(RAIL2.len-4,s+350);near(railP((a+e)/2),{r:2600,must:200},()=>{trackRun(a,e,1);if(e>LOOP2[0]&&a<LOOP2[1])trackRun(Math.max(a,LOOP2[0]),Math.min(e,LOOP2[1]),-1);});}
  /* where it's off the ground: which roads go under, where the piers can stand, and what's between them */
  const pt=s=>{const i=clamp(Math.floor(s/RAIL2.len*N),0,N-1),a=L[i],b=L[i+1],t=clamp((s-a.s)/((b.s-a.s)||1),0,1);return{x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t),tx:lerp(a.tx,b.tx,t),tz:lerp(a.tz,b.tz,t)};},at=(s,l,y)=>{const p=pt(s);return[p.x-p.tz*l,p.y+y,p.z+p.tx*l];};
  for(let i=0;i<N;i++){if(!L[i].br)continue;let j=i;while(j<N&&L[j+1].br)j++;const s0=L[i].s,s1=L[j].s,gaps=[];
    for(const x of R2X.filter(x=>x.s>s0-20&&x.s<s1+20).sort((a,b)=>a.s-b.s)){const a=Math.max(s0+1,x.s-x.hw),b=Math.min(s1-1,x.s+x.hw),l=gaps[gaps.length-1];if(l&&a<l[1]+7)l[1]=Math.max(l[1],b);else gaps.push([a,b]);}
    const S=[];let c=s0;for(const[a,b]of[...gaps,[s1,s1]]){const n=Math.max(1,Math.round((a-c)/15));if(a-c>1)for(let k=0;k<n;k++)S.push([lerp(c,a,k/n),lerp(c,a,(k+1)/n),0]);if(b>a)S.push([a,b,1]);c=b;}
    for(let q=0;q<S.length;q+=14){const M=S.slice(q,q+14),mid=pt((M[0][0]+M[M.length-1][1])/2),last=q+14>=S.length;near(mid,{r:3000,must:200},()=>r2Arches(M,last));}
    for(let k=i;k<=j;k++){const p=L[k],key=r2Key(p.x,p.z);let l=R2G.get(key);if(!l)R2G.set(key,l=[]);l.push(k);for(const s of[-1,1])addRect(p.x-p.tz*s*4.8,p.z+p.tx*s*4.8,.25,5.2,Math.atan2(p.tx,p.tz),p.y-1.2,p.y+3);}
    i=j;}
  function r2Arches(S,last){const it=dalm(pt(S[0][0]).x),C1=it?0xb9ae96:STONE,C2=it?0xc6bba2:STONE2,IR=it?0x2a5a8c:0x24443c,IR2=it?0x3a6f9f:0x35584f,g=new GB(),h=new GB(),w=4.75;
    const pier=s=>{const p=pt(s),gy=(x,z)=>groundH(x,z)-2.2,b=Math.min(gy(p.x,p.z),gy(p.x-p.tz*w,p.z+p.tx*w),gy(p.x+p.tz*w,p.z-p.tx*w)),H=p.y-1.3-b,rot=Math.atan2(p.tx,p.tz),f=Math.min(.6,H*.022),o=(u,v,e,y)=>[u*(w+e),y,v*(1.15+e*.6)];g.at(p.x,b,p.z,rot);for(const[A,B]of[[[-1,1],[1,1]],[[1,-1],[-1,-1]],[[1,1],[1,-1]],[[-1,-1],[-1,1]]])g.quad(o(A[0],A[1],f,0),o(B[0],B[1],f,0),o(B[0],B[1],0,H),o(A[0],A[1],0,H),C1);g.box(-w-.22,H-.5,-1.35,w+.22,H-.18,1.35,C2,true);g.m=null;addRect(p.x,p.z,w,1.2,rot,b,p.y-1.2);};
    for(const[a,b,road]of S){pier(a);const sp=b-a,n=Math.max(2,Math.ceil(sp/(road?4:1.9))),F=(s,A,B,C,D,c,G)=>s>0?(G||g).quad(A,B,C,D,c):(G||g).quad(B,A,D,C,c),rad=sp/2-1.15,yb=u=>{const d=Math.abs(u-sp/2);return d>=rad?Math.min(rad,6.2):Math.min(rad,6.2)*(1-Math.sqrt(1-d*d/(rad*rad)));};
      for(let k=0;k<n;k++){const u0=sp*k/n,u1=sp*(k+1)/n,p=(u,l,y)=>at(a+u,l,y);
        g.quad(p(u0,-4.9,-.26),p(u0,4.9,-.26),p(u1,4.9,-.26),p(u1,-4.9,-.26),0x6a655d);
        if(!road){for(const e of[-1,1]){F(e,p(u1,e*w,-2.15-yb(u1)),p(u0,e*w,-2.15-yb(u0)),p(u0,e*w,-1.25),p(u1,e*w,-1.25),C2);}g.quad(p(u0,-w,-2.15-yb(u0)),p(u0,w,-2.15-yb(u0)),p(u1,w,-2.15-yb(u1)),p(u1,-w,-2.15-yb(u1)),C1);
          for(const s of[-1,1]){F(s,p(u0,s*4.95,-1.3),p(u1,s*4.95,-1.3),p(u1,s*4.95,.92),p(u0,s*4.95,.92),C1);F(s,p(u1,s*4.6,-.26),p(u0,s*4.6,-.26),p(u0,s*4.6,.92),p(u1,s*4.6,.92),C1);F(s,p(u0,s*5.08,.92),p(u1,s*5.08,.92),p(u1,s*5.08,1.08),p(u0,s*5.08,1.08),C2);F(s,p(u1,s*4.48,.92),p(u0,s*4.48,.92),p(u0,s*4.48,1.08),p(u1,s*4.48,1.08),C2);F(s,p(u0,s*5.08,1.08),p(u1,s*5.08,1.08),p(u1,s*4.48,1.08),p(u0,s*4.48,1.08),C2);F(s,p(u0,s*4.95,-.62),p(u1,s*4.95,-.62),p(u1,s*5.2,-.42),p(u0,s*5.2,-.42),C2);F(s,p(u0,s*5.2,-.42),p(u1,s*5.2,-.42),p(u1,s*4.95,-.26),p(u0,s*4.95,-.26),C2);}}
        else{/* over a road: iron plates, with ribs on them */g.quad(p(u0,-4.9,-1.25),p(u0,4.9,-1.25),p(u1,4.9,-1.25),p(u1,-4.9,-1.25),0x4a4e52);
          for(const s of[-1,1]){F(s,p(u0,s*5.0,-1.5),p(u1,s*5.0,-1.5),p(u1,s*5.0,1.0),p(u0,s*5.0,1.0),IR,h);F(s,p(u1,s*4.86,-1.5),p(u0,s*4.86,-1.5),p(u0,s*4.86,1.0),p(u1,s*4.86,1.0),IR,h);for(const[y0,y1]of[[-1.62,-1.48],[.98,1.12]]){F(s,p(u0,s*5.2,y0),p(u1,s*5.2,y0),p(u1,s*5.2,y1),p(u0,s*5.2,y1),IR2,h);F(s,p(u1,s*4.66,y0),p(u0,s*4.66,y0),p(u0,s*4.66,y1),p(u1,s*4.66,y1),IR2,h);F(s,p(u0,s*5.2,y1),p(u1,s*5.2,y1),p(u1,s*4.66,y1),p(u0,s*4.66,y1),IR2,h);F(s,p(u1,s*5.2,y0),p(u0,s*5.2,y0),p(u0,s*4.66,y0),p(u1,s*4.66,y0),IR2,h);}
            const q=pt(a+u0);h.at(q.x-q.tz*s*5.07,q.y,q.z+q.tx*s*5.07,Math.atan2(q.tx,q.tz));h.box(-.09,-1.5,-.07,.09,1.0,.07,IR2);h.m=null;}}}
      /* a long one is hung from two bows */
      if(road&&sp>34){const H=Math.min(9.5,sp*.17),m=Math.round(sp/4.2),y=u=>1.1+H*4*(u/sp)*(1-u/sp);for(const s of[-1,1]){let l=null;for(let k=0;k<=m;k++){const u=sp*k/m,c=at(a+u,s*5.0,y(u)),d=at(a+u,s*5.0,y(u)+.62);if(l){for(const[A,B]of[[l[0],c],[l[1],d]])h.tube(A,B,.19,.19,6,IR);h.tube(l[0],d,.07,.07,4,IR2);h.tube(l[1],c,.07,.07,4,IR2);}l=[c,d];if(k&&k<m)h.tube(at(a+u,s*5.0,1.0),c,.075,.075,5,IR2);}}
        for(let k=2;k<m-1;k+=2){const u=sp*k/m;if(y(u)<6.4)continue;h.tube(at(a+u,-5,y(u)+.5),at(a+u,5,y(u)+.5),.12,.12,5,IR);const v=sp*(k+2)/m;if(k+2<m-1&&y(v)>=6.4){h.tube(at(a+u,-5,y(u)+.5),at(a+v,5,y(v)+.5),.05,.05,4,IR2);h.tube(at(a+u,5,y(u)+.5),at(a+v,-5,y(v)+.5),.05,.05,4,IR2);}}}}
    if(last)pier(S[S.length-1][1]);
    for(const[G,m]of[[g,stoneMat],[h,furnMat]])if(G.k){const M=new THREE.Mesh(G.build(),m);M.castShadow=M.receiveShadow=true;nvBig(M);}}
  /* poles with their wires, and a fence each side */
  for(let a=30;a<RAIL2.len-30;a+=500){const b=Math.min(RAIL2.len-30,a+500);near(pt((a+b)/2),{r:1500,must:0},function*(){const g=new GB(),w=[],it=dalm(pt(a).x),bare=s=>brAt(B0+s),off=railOff;let last=null;
    for(let s=Math.ceil(a/45)*45;s<b+45;s+=45){if(s>RAIL2.len-30||bare(s)){last=null;continue;}const p=railP(B0+s),[x,z]=off(p,6.1);if(stnAt(x,z,3)){last=null;continue;}const h=groundH(x,z),top=Math.max(h+4,p.y+5.4);
      if(s<b){g.at(x,0,z,Math.atan2(-p.tx,-p.tz));g.tube([0,h-.6,0],[0,top+.35,0],.11,.075,6,RWOOD,true);for(const y of[0,-.55]){g.cbox(0,top+y,0,1.5,.09,.09,RWOOD,true);for(const q of[-.62,-.25,.25,.62])g.cbox(q,top+y+.11,0,.06,.12,.06,0xdfe6e2);}}
      const P4=[-.62,-.25,.25,.62].flatMap(q=>[0,-.55].map(y=>[x-p.tz*q,top+y+.17,z+p.tx*q]));if(last)P4.forEach((c,k)=>{const d=last[k];for(let u=0;u<4;u++)for(const t of[u/4,(u+1)/4])w.push(lerp(d[0],c[0],t),lerp(d[1],c[1],t)-2.2*t*(1-t),lerp(d[2],c[2],t));});last=P4;}
    yield;for(const e of[-1,1]){let q=null;for(let s=a;s<=b+.1;s+=5){const p=railP(B0+s);if(bare(s)||e>0&&(s<132||s>RAIL2.len-132)){q=null;continue;}const[x,z]=off(p,e*8.6),h=groundH(x,z);if(Math.abs(p.y-h)>5||waterLevelAt(x,z)!==null||dalm(x)&&roadAt(x,z,h)&&roadAt(x,z,h).d<6){q=null;continue;}
        g.m=null;g.box(x-.055,h-.3,z-.055,x+.055,h+1.15,z+.055,it?0x8a7658:0x75695a);if(q)for(const y of[.35,.7,1.05])w.push(q[0],q[1]+y,q[2],x,h+y,z);q=[x,h,z];}}
    if(g.k){const m=new THREE.Mesh(g.build(),furnMat);m.castShadow=true;nvBig(m);}if(w.length){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(w,3));nvBig(new THREE.LineSegments(G,wireMat));}});}
  /* signals and buffers, at each end and either side of the passing loop */
  near(L[0],{r:2500},()=>{railBuffers([[B0+9,1]]);railSignals([[B0+150,1],[B0+260,-1]]);});near(L[N],{r:2500},()=>{railBuffers([[B0+RAIL2.len-9,-1]]);railSignals([[B0+RAIL2.len-140,-1],[B0+RAIL2.len-420,1]]);});near(railP(RUN2.meet),{r:2500},()=>railSignals([[LOOP2[0]-60,1],[LOOP2[1]+60,-1]]));
  /* a board where one country stops and the other starts */
  {let i=L.findIndex(p=>p.x>WB.x1);if(i>0){const p=L[i];near(p,{r:1500},()=>{const g=new GB();for(const e of[-1,1])for(const[d,ct]of[[1.1,'aldmoor'],[-1.1,'dalmalio']]){const x=p.x-p.tz*e*5.6,z=p.z+p.tx*e*5.6,h=groundH(x,z)-p.y;g.at(x,p.y,z,Math.atan2(-p.tx,-p.tz));g.tube([0,h-.4,d],[0,3.4,d],.05,.05,6,0xd8d8d4);flagCloth(g,ct,(u,v)=>[.02,3.35-v*1.2,d+.06+u*1.7]);}nvBig(new THREE.Mesh(g.build(),furnMat));});}}
  /* you can walk along it */
  const d0=deckAt;deckAt=(x,z,y)=>{if(y!==undefined&&x>RAIL2.bb[0]&&x<RAIL2.bb[1]&&z>RAIL2.bb[2]&&z<RAIL2.bb[3]){const l=R2G.get(r2Key(x,z));if(l)for(const k of l){const p=L[k],q=L[Math.min(N,k+1)];if(!q.br)continue;const dx=x-p.x,dz=z-p.z,u=dx*p.tx+dz*p.tz,v=-dx*p.tz+dz*p.tx;if(u>=-.6&&u<=q.s-p.s+.2&&Math.abs(v)<4.9){const h=lerp(p.y,q.y,clamp(u/((q.s-p.s)||1),0,1));if(y>h-1.6)return h-.2;}}}return d0?d0(x,z,y):null;};
}
