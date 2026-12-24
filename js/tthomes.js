/* ---------- homes in Tortanya: six huts by the safari trails and a painted house in town ----------
   Fetched with the country. What they cost and where they stand is in ttlife.js; how they're put up, and the furniture, in ttrooms.js.
   Local metres: +z is the front, which looks out over the plain, y 0 the ground. Three sorts, two of each, no two the same colours:
     thRoundPlan(v)   one big round room under a roof that comes down over a veranda
     thStiltPlan(v)   a woven house on legs, with a deck in front, steps at the side and the bikes underneath
     thPairPlan(v)    two round huts and a covered walk between them
   The ground in front of all of them is left alone: that's what they're for. */
/* where something stands with its back to a round wall */
const thOn=(cx,cz,R,a,w)=>{const d=Math.sqrt(Math.max(0,R*R-w*w))-.02;return[cx+Math.sin(a)*d,cz+Math.cos(a)*d,a+Math.PI];};
/* what the walls are painted with outside: foot, wall, a band of pattern, wall */
const thCoat=(v,sd,y,h)=>[[.42,v.foot||0x8f4327,1,sd],[y,v.wall,1,sd],[y+(h||.40),0xffffff,2,(v.band||.3),y,y+(h||.40)],[99,v.wall,1,sd]];
const thInner=v=>[[.95,5,v.dado||0xc98a52],[1.0,0,v.line||0x1f7f7c],[99,11,0xffffff]];
/* the partition across the back of a round room, with a door in it; z where, a half as long, d: how wide the door's half is */
const thWallIn=(z,a,x,w,n,c,s)=>({ax:'x',at:z,t:.14,a:-a+x,b:a+x,h:[hDoor(x-w,x+w,{hi:'a',s:s||-1,c:c||0x1f7f7c,n},{y1:2.05,fc:0x7a5636})]});

/* ================= round ================= */
function thRoundPlan(v){return s=>{const R=v.R,cz=-R*.41,RE=R*1.62,FR=RE-.42,m=v.m||.74,H0=2.28,F=.46,zp=cz-R*.44,sd=v.sd,top=(x,z)=>H0+(RE-Math.hypot(x,z))*m-.02,ch=Math.sqrt((R-.1)**2-(zp-cz)**2),big=R>4.3;
  const rail=(x,z)=>Math.hypot(x,z)<FR-.02,fx=1.05;
  return{seed:sd,wallC:v.wall,lowest:0,door:[0,cz+R+1],roofs:[[-RE*.78,RE*.78,-RE*.78,RE*.78]],ok:rail,bal:(x,z)=>Math.hypot(x,z-cz)>R,
    decks:[[-FR,FR,-FR,FR,F,F,0,(u,w)=>Math.hypot(u,w)<FR+.05],[-fx,fx,FR-.25,FR+1.15,F,.05,'z']],grow:v.grow,lawn:28,
    levels:[{y:F,ch:2.35,trim:0x7a5636,amb:0x75654c,lampC:0xffcf8c,rooms:[{x0:-R,x1:R,z0:-R*2,z1:zp,void:true,wall:[5,v.bath||0xdfe0c8],dado:[8,v.tile||0x5f9f9a]},{x0:-R,x1:R,z0:zp,z1:R,void:true,wall:[11,0]}],
      walls:[thWallIn(zp,ch,0,.44,'the bathroom door',v.door)],zones:[[-FR,FR,-FR,FR]],
      lamps:[[0,2.5,cz+.6,1.5],[R*.62,1.0,zp+.3,.8],[-R*.5,1.9,zp+1,.95],[-R*.45,1.6,cz+R*.55,.8],[0,2.0,zp-1.2,1.1],[-2.4,2.0,cz+R+1.5,.9],[2.4,2.0,cz+R+1.5,.9]],
      spots:[{k:'bed',x:R*.50,z:zp+1.5,r:1.8},{k:'kettle',x:-R*.50,z:zp+.8,r:1.35},{k:'keys',x:1.3,z:cz+R-.75,r:1.1},{k:'wardrobe',x:-R*.80,z:cz+.15,r:1.3}],start:[.55,cz+.1,Math.PI-.25],
      furnish(c){const{b,g,e,r,L,B}=c,Ri=R-.12,A=thArc(0,cz,R,.75);
        thSkin(c,A,{top:u=>{const[x,z]=A.at(u,.1);return top(x,z);},out:thCoat(v,sd,1.02+.0,.0+.36).concat(),in:thInner(v),holes:[{u:A.of(0),w:1.0,y0:0,y1:2.06,k:'door'},...[-1,1].map(q=>({u:A.of(q*.66),w:big?1.7:1.4,y0:.78,y1:1.98,k:'win'})),...[-1,1].map(q=>({u:A.of(q*1.42),w:1.05,y0:.95,y1:1.92,k:'win'})),{u:A.of(Math.PI),w:.9,y0:1.32,y1:1.95,k:'win'}]});
        doorLeaf(B,0,{ax:'x',at:cz+R},{a:-.5,b:.5,y1:2.05,leaf:{hi:'a',s:-1,c:v.door,n:'the front door',k:'front',top:1}});
        /* floor: beaten smooth, polished by feet, with a ring of tiles round it */
        b.st(2);const n=40,q=(a,k)=>[Math.sin(a)*Ri*k,.03,cz+Math.cos(a)*Ri*k];for(let i=0;i<n;i++){const a=i/n*6.2832,d=(i+1)/n*6.2832;b.tri([0,.03,cz],q(a,.9),q(d,.9),v.floor||0xb8764a);b.quad(q(a,1.02),q(d,1.02),q(d,.9),q(a,.9),i%2?0x8f4a2c:0xd8a468);}
        const K=v.cs;THF.mat(b,-1.5,1.5,cz-.6,cz+2.4-.0,[K[0],K[1],K[2],K[3]],1);
        THF.bed(b,g,R*.51,zp+.09,0,K,{w:v.bed||.86,sides:big?[1]:[-1]});
        THF.kitchen(b,-R*.50,zp+.08,0,big?1.38:1.12,r,{c:v.kit,shelf:true});
        THF.table(b,-R*.44,cz+R*.44,big?.52:.44,big?3:2,0x9a6a40);TTKb.bowl(b,-R*.44,.74,cz+R*.44,.17,[0xe08a1e,0xe8c030]);foodAt(g,'cup-tea',-R*.44+.25,.75,cz+R*.44-.2,.12);
        {const[x,z,a]=thOn(0,cz,Ri,-Math.PI/2-.02,.72);THF.wardrobe(b,x,z,a,v.chest||THC.teal,.62);}
        {const[x,z,a]=thOn(0,cz,Ri,.30,.55);HF.pegs(b,x,z,a,K[0]);}
        {const[x,z,a]=thOn(0,cz,Ri,Math.PI/2+.05,.5);if(big)THF.shelf(b,x,z,a,.46,r);else THF.carving(b,x-.25,.0,z,a+.4,1.1);}
        if(big){THF.sling(b,R*.46,cz+R*.40,Math.PI*1.18,v.sling||K[0]);THF.basket(b,R*.18,zp+.42,.8,2);THF.carving(b,R*.80,.03,cz+R*.36,-1.9,1.25);}THF.basket(b,-R*.72,cz+R*.52,.9,big?0:1);
        THF.discs(b,big?-.95:-.9,1.92,zp+.085,0,3,v.k);HF.pic(b,g,thView(v.pic),.78,R*.51+.0,1.86,zp+.085,0);
        THF.lantern(b,0,2.35,cz+.5,H0+RE*m-.9-F,0x6a4426);THF.gourd(b,-R*.5,2.02,zp+.95,4.2);
        /* the bathroom: a tin tub, a clay basin, a window for looking at hills through */
        HFN.tin(b,R*.40,zp-.09,Math.PI);THF.basin(b,-R*.40,zp-.09,Math.PI,THC.teal);HF.loo(b,0,cz-Ri+.16,0);THF.gourd(b,0,2.0,zp-1.0,3.6);THF.basket(b,-R*.36,zp-R*.42+.1,.7,2);HF.rug(b,-.7,.7,zp-1.35,zp-.35,K[1],K[2]);
        /* the veranda: two chairs with a table between, a bench, jars */
        const vz=(cz+R+FR)/2+.10;for(const x of[-1,1])THF.sling(e,x*2.05,vz-.05,-x*.12,K[x>0?0:2],.001);e.st=undefined;e.tube([3.05,.0,vz],[3.05,.42,vz],.05,.04,7,0x5e452c);e.tube([3.05,.42,vz],[3.05,.46,vz],.26,.26,16,0x9a6a40,true);TTK.pot(e,3.05,.46,vz,.22,0x1f7f7c);L.rects.push([-2.4,-1.7,vz-.4,vz+.45],[1.7,2.4,vz-.4,vz+.45],[2.85,3.25,vz-.2,vz+.2]);
        THF.bench(e,-4.05*R/4.7,cz+R*.86,.72,.62,K[0],.001);L.rects.push([-4.5*R/4.7-.3,-4.05*R/4.7+.3,cz+R*.86-.3,cz+R*.86+.55]);
        thThatch(B.p,b,F,{x:0,z:0,hw:RE,hd:RE,y:F+H0,m,sd,n:9});}}],
    outside(p,B){const S=HX.solid,O=ttPath(FR,FR,FR-.02,9),k=v.k;TTK.ring(p,O,O,-1,F-.06,v.foot||0x8f4327,1,sd);TTK.ring(p,ttPath(FR+.05,FR+.05,FR+.03,9),ttPath(FR+.05,FR+.05,FR+.03,9),F-.13,F+.01,0x6b4c30,7,sd);
      /* boards outside the room only: a ring from its wall to the edge */
      {const n=72;for(let i=0;i<n;i++){const a=i/n*6.2832,d=(i+1)/n*6.2832,I=t=>{const s0=Math.sin(t),c0=Math.cos(t),B2=-cz*c0,D=Math.sqrt(R*R-cz*cz*s0*s0),q=-B2+D;return[s0*q,c0*q];},E=t=>[Math.sin(t)*(FR+.04),Math.cos(t)*(FR+.04)],a0=I(a),a1=I(d),b0=E(a),b1=E(d);p.quad([b0[0],F,b0[1]],[b1[0],F,b1[1]],[a1[0],F,a1[1]],[a0[0],F,a0[1]],0x9a7850,[b0,b1,a1,a0].map(q=>[q[0],q[1],7,.4]));}}
      const N=big?15:13,PR=FR-.22,P2=[];for(let i=0;i<N;i++){const a=(i+.5)/N*6.2832;P2.push([Math.sin(a)*PR,Math.cos(a)*PR]);}
      P2.forEach(([x,z],i)=>{thPost(p,x,z,F-1.2,F+H0+.12,k+i);if(!v.norail||z>0){}const q=P2[(i+1)%N],gap=i===N-1;const L=B.levels[0];if(!gap){if(Math.hypot((x+q[0])/2,(z+q[1])/2-cz)>R+.35)thRail(p,[x,z],q,F);for(let t=0;t<=1;t+=.2){const X=lerp(x,q[0],t),Z=lerp(z,q[1],t),f=FR/Math.hypot(X,Z);L.rects.push([X*f-.09,X*f+.09,Z*f-.09,Z*f+.09]);}}});
      thSteps(p,'z',-fx,fx,FR+.02,FR+1.15,F,.05);for(const s of[-1,1])thJar(p,s*1.5,-.02,FR+.45,.95,s>0?0x1f7f7c:0xb4582f),S.push([s*1.5-.3,s*1.5+.3,FR+.15,FR+.75]);
      for(const s of[-1,1])thLamp(p,s*1.45,F+1.96,FR-.62),HX.lamps[HX.lamps.length-1][3]=F;
      thShed(p,B.shed,k);HX.sale=[s.sd*5.2,FR+1.2,s.sd*.5];HX.plate=[s.sd*(1.0),F+1.62,cz+R*Math.cos(.215)+.16,.21*s.sd];
      TTK.basket(p,-R*.9,F,FR*.45,.24,0xe08a1e,mulberry(5));p.fd=[0,0,0,0];
      /* a stack of firewood under the eaves at the back */
      for(let i=0;i<18;i++){const x=-1.4+(i%6)*.2+(Math.floor(i/6)%2)*.1,y=F+.10+Math.floor(i/6)*.17;p.tube([x,y,-FR+.25],[x,y,-FR+.85],.085,.08,7,i%3?0x7a5636:0x6b4c30,true);}
      for(const[x,z,w]of[[-9.2,7.5,1.9],[8.6,9.2,2.1]]){const q=s.sd*x;TTK.box(p,q-w/2,.34,z-.2,q+w/2,.44,z+.2,0x7a5a3a,7,.3);p.tube([q-w*.35,-.3,z],[q-w*.35,.36,z],.16,.14,8,0x6b4c30);p.tube([q+w*.35,-.3,z],[q+w*.35,.36,z],.16,.14,8,0x6b4c30);p.seat(q-.4,z,Math.PI,.45,true);p.seat(q+.4,z,Math.PI,.45,true);S.push([q-w/2,q+w/2,z-.2,z+.2,1]);}}};};}

/* ================= on stilts ================= */
function thStiltPlan(v){return s=>{const X=4.7,Z0=-4.1,Z1=2.1,DZ=5.2,DX=5.5,F=2.3,sd=v.sd,q=s.sd,zc=.45,HW=6.6,HD=5.75,H0=2.15,m=.72,k=v.k,hue=v.cs;
  const roofH=(x,z)=>H0+m*Math.min(HD,Math.max(0,Math.min(HW-Math.abs(x),HD-Math.abs(z-zc))))-.03,xs=q*DX,xe=q*(DX+3.2),z0=2.9,z1=4.3;
  return{seed:sd,wallC:v.wall,low:F-.35,door:[0,Z1+1],roofs:[[-HW,HW,zc-HD,zc+HD]],ok:(x,z)=>x>-DX&&x<DX&&z>Z0-.2&&z<DZ,bal:(x,z)=>z>Z1||Math.abs(x)>X,
    decks:[[-DX,DX,Z1-.2,DZ,F,F],[-DX,DX,Z0,Z1,F,F],[Math.min(xs,xe),Math.max(xs,xe),z0,z1,q>0?F:.05,q>0?.05:F,'x']],grow:v.grow,lawn:28,
    levels:[{y:F,ch:2.35,trim:0x6b4c30,amb:0x75674e,lampC:0xffcf8c,rooms:[{x0:-X,x1:1.3,z0:Z0,z1:Z1,floor:[1,0xa07848],wall:[11,0],open:2.3},{x0:1.3,x1:X,z0:-1.75,z1:Z1,floor:[1,0xa07848],wall:[11,0],open:2.3},{x0:1.3,x1:X,z0:Z0,z1:-1.75,floor:[2,0x7fa8a0],wall:[5,0xe6e0c4],dado:[8,v.tile||0x5f9f9a],open:2.3}],
      walls:[{ax:'x',at:-1.75,t:.12,a:1.24,b:X},{ax:'z',at:1.3,t:.12,a:Z0,b:-1.69,h:[hDoor(-2.85,-2.0,{hi:'a',s:-1,c:v.door,n:'the bathroom door'},{fc:0x7a5636})]}],zones:[[-DX,DX,Z0,DZ]],
      lamps:[[-1.6,2.5,-.6,1.5],[3.0,2.2,.4,1.1],[-2.9,1.9,-3.0,1.0],[3.0,2.1,-2.9,1.1],[-3.6,2.1,3.7,.95],[1.2,2.1,3.7,.95],[4.2,1.0,1.2,.6]],
      spots:[{k:'bed',x:3.2,z:.25,r:1.8},{k:'kettle',x:-2.7,z:-3.3,r:1.4},{k:'keys',x:1.05,z:1.5,r:1.1},{k:'wardrobe',x:-4.0,z:-.9,r:1.2}],start:[1.2,.2,Math.PI+.35],
      furnish(c){const{b,g,e,r,L,B}=c,run=(x0,z0,x1,z1,holes)=>{const S=thLine(x0,z0,x1,z1);thSkin(c,S,{t:.20,top:u=>{const[x,z]=S.at(u,.05);return roofH(x,z);},holes,out:[[.10,0x6b4c30,7,sd],[1.0,v.wall,8,sd],[1.10,0x6b4c30,7,sd],[1.46,0xffffff,2,v.band,1.1,1.46],[1.54,0x6b4c30,7,sd],[99,v.wall2||0xc8a262,8,sd]],in:[[.9,4,v.dado||0x9a7a50],[.95,0,v.line||0x1f7f7c],[99,11,0xffffff]]});};
        run(-X,Z1,X,Z1,[{u:X-.0,w:1.02,y0:0,y1:2.06,k:'door'},{u:X-2.75,w:2.1,y0:.55,y1:2.02,k:'win'},{u:X+2.95,w:2.1,y0:.55,y1:2.02,k:'win'}]);run(X,Z1,X,Z0,[{u:Z1-1.45+.3,w:.8,y0:1.0,y1:1.9,k:'win'}]);run(X,Z0,-X,Z0,[{u:X-3.35,w:.95,y0:1.3,y1:1.95,k:'win'},{u:X+2.7,w:1.5,y0:1.12,y1:1.95,k:'win'},{u:X+.2,w:.9,y0:.95,y1:1.95,k:'win'}]);run(-X,Z0,-X,Z1,[{u:3.95,w:1.7,y0:.75,y1:2.0,k:'win'}]);
        doorLeaf(B,0,{ax:'x',at:Z1},{a:-.51,b:.51,y1:2.05,leaf:{hi:'a',s:-1,c:v.door,n:'the front door',k:'front',top:1}});
        /* posts at the corners, inside and out */
        for(const x of[-X,X])for(const z of[Z0,Z1]){e.tube([x,-.2,z],[x,roofH(x,z)+.05,z],.13,.11,8,0x6b4c30);b.st(7);b.tube([x*.98,0,z*.98],[x*.98,roofH(x,z),z*.98],.13,.11,8,0x6b4c30);}
        THF.mat(b,-2.6,.6,-1.9,1.1,[hue[0],hue[1],hue[2],hue[3]]);THF.kitchen(b,-2.75,Z0+.11,0,1.55,r,{c:v.kit,gap:1,sink:-.2,stove:1.0});THF.table(b,-2.9,.55,.50,3,0x9a6a40);TTKb.bowl(b,-2.9,.74,.55,.17,[0xc8321e,0xe8c030]);foodAt(g,'cup-tea',-2.65,.75,.3,.12);
        THF.bed(b,g,X-.12,.20,-Math.PI/2,hue,{w:.90,sides:[-1],h:2.4});THF.wardrobe(b,-X+.12,-1.05,Math.PI/2,v.chest,.6);HF.pegs(b,1.05,Z1-.11,Math.PI,hue[0]);THF.shelf(b,.55,Z0+.12,0,.40,r);THF.basket(b,1.75,-1.3,.85,2);THF.discs(b,3.0,1.75,-1.685,0,4,k);HF.pic(b,g,thView(v.pic),.75,-X+.115,1.70,-2.75,Math.PI/2);
        THF.lantern(b,-1.3,2.35,-.4,5.6,0x6a4426);THF.gourd(b,-2.7,2.0,-3.0,3.2);THF.gourd(b,3.0,2.15,.7,4.2);THF.carving(b,-4.25,.03,1.55,2.2,1.2);
        HFN.tin(b,3.35,Z0+.12,0);THF.basin(b,X-.12,-2.35,-Math.PI/2,THC.clay);HF.loo(b,1.78,Z0+.12,0);THF.gourd(b,3.0,2.05,-2.8,3.4);HF.rug(b,2.3,3.8,-2.95,-2.0,hue[1],hue[2]);
        /* the deck: boards, chairs, a long bench, a hammock in the corner nobody's managed to get out of gracefully */
        for(let i=0;i<Math.round(DX*2/.21);i++){const x=-DX+i*.21;TTK.box(e,x,-.10,Z1+.09,x+.20,0,DZ+.05,i%3?0x9a7850:0x8a6a44,7,.2+(i%7)*.09);}for(const x of[-1,1])for(let i=0;i<30;i++){const z=Z0-.1+i*.21;if(z<Z1)TTK.box(e,x>0?X+.09:-DX-.05,-.10,z,x>0?DX+.05:-X-.09,0,z+.20,i%3?0x9a7850:0x8a6a44,7,.3);}
        for(const x of[-1.75,-.55])THF.sling(e,x,3.65,x<-1?.10:-.06,hue[x<-1?0:2],.001);e.tube([-1.15,0,3.35],[-1.15,.42,3.35],.05,.04,7,0x5e452c);e.tube([-1.15,.42,3.35],[-1.15,.46,3.35],.22,.22,16,0x9a6a40,true);TTK.pot(e,-1.15,.46,3.35,.2,0xb4582f);L.rects.push([-2.1,-.2,3.25,4.1]);
        THF.bench(e,q*2.6,Z1+.14,0,.85,hue[0],.001);L.rects.push([q*2.6-.9,q*2.6+.9,Z1+.1,Z1+.62]);
        {const A=[-q*5.1,1.15,3.0],D=[-q*3.0,1.15,4.75],n=12;for(let i=0;i<n;i++)for(let j=0;j<4;j++){const P2=(u,w)=>{const t=Math.sin(u*Math.PI),wd=.10+.40*Math.pow(t,.6),dx=(D[0]-A[0]),dz=(D[2]-A[2]),l=Math.hypot(dx,dz),ww=(w-.5)*2;return[lerp(A[0],D[0],u)-dz/l*wd*ww,1.45-.95*t+.22*ww*ww*t,lerp(A[2],D[2],u)+dx/l*wd*ww];};e.quad(P2(i/n,(j+1)/4),P2((i+1)/n,(j+1)/4),P2((i+1)/n,j/4),P2(i/n,j/4),hue[(i>>1)%hue.length],[[i*.2,j*.2,5,.6],[i*.2+.2,j*.2,5,.6],[i*.2+.2,j*.2+.2,5,.6],[i*.2,j*.2+.2,5,.6]]);}e.tube([A[0],1.45,A[2]],[-q*5.35,1.9,2.85],.015,.015,4,0xd8c8a0);e.tube([D[0],1.45,D[2]],[-q*2.75,1.95,5.02],.015,.015,4,0xd8c8a0);L.rects.push([Math.min(A[0],D[0])+.3,Math.max(A[0],D[0])-.3,3.3,4.5]);const yaw=Math.atan2(-(q*.9),-1.0)+Math.PI;e.seat((A[0]+D[0])/2,(A[2]+D[2])/2,Math.PI,.52,true);}
        /* the rail round the deck, open at the steps */
        const P2=[[-DX,Z1+.05],[-DX,z0],[-DX,DZ],[-2.75,DZ],[0,DZ],[2.75,DZ],[DX,DZ],[DX,z1],[DX,z0],[DX,Z1+.05]];if(q<0){P2[1][1]=z0;P2.splice(1,1,[-DX,z0],[-DX,z1]);}
        P2.forEach((a,i)=>{thPost(e,a[0],a[1],-.3,roofH(a[0],a[1])+.12,k+i,.075);L.rects.push([a[0]-.08,a[0]+.08,a[1]-.08,a[1]+.08]);const d=P2[i+1];if(!d)return;const st=a[0]===d[0]&&Math.sign(a[0])===q&&Math.min(a[1],d[1])>=z0-.01&&Math.max(a[1],d[1])<=z1+.01;if(st)return;thRail(e,a,d,0,.80);L.rects.push([Math.min(a[0],d[0])-.06,Math.max(a[0],d[0])+.06,Math.min(a[1],d[1])-.06,Math.max(a[1],d[1])+.06]);});
        for(const x of[-1,1])L.rects.push([x>0?X:-DX-.1,x>0?DX+.1:-X,Z0-.2,Z1+.12]);
        thThatch(B.p,b,F,{x:0,z:zc,hw:HW,hd:HD,y:F+H0,m,sd,r:.42,n:6});}}],
    outside(p,B){const S=HX.solid;
      /* the legs, in rows, with a gap between them wide enough for two bikes; beams, braces */
      for(const x of[-DX+.15,-3.0,3.0,DX-.15])for(const z of[Z0+.1,-1.0,Z1,DZ-.1]){thPost(p,x,z,-1.2,F-.12,k+Math.round(x*3+z),.14);const[a,b]=toWorld(B,x,z);addCirc(a,b,.17,B.y-2,B.y+F-.4);p.tube([x,-.3,z],[x,.12,z],.24,.20,8,0x9a7050,true);}
      for(const z of[Z0+.1,-1.0,Z1,DZ-.1]){p.tube([-DX,F-.22,z],[DX,F-.22,z],.11,.11,7,0x5e452c,true);}for(const x of[-DX+.15,-3.0,0,3.0,DX-.15])p.tube([x,F-.36,Z0-.1],[x,F-.36,DZ+.1],.09,.09,7,0x6b4c30,true);for(const s of[-1,1])for(const z of[Z0+.1,DZ-.1])p.tube([s*(DX-.15),F-1.2,z],[s*(DX-1.3),F-.3,z],.05,.05,6,0x5e452c);
      TTK.box(p,-DX+.02,F-.13,Z0-.12,DX-.02,F-.10,Z1,0x7a5a3a,7,.4);
      thSteps(p,'x',z0,z1,xs,xe,F,.05);for(const z of[z0+.04,z1-.04]){const f=t=>[lerp(xs,xe,t),lerp(F,.05,t)];for(const t of[.02,.5,.98]){const[x,y]=f(t);p.tube([x,y-.3,z],[x,y+.88,z],.05,.045,7,0x6b4c30,true);}const a=f(0),d=f(1);p.tube([a[0],a[1]+.84,z],[d[0],d[1]+.84,z],.035,.035,6,0x8a6a42);S.push([Math.min(xs,xe),Math.max(xs,xe),z-.05,z+.05]);}
      for(const x of[xs*.93,-xs*.4])thLamp(p,x,F+1.92,DZ-.25),HX.lamps[HX.lamps.length-1][3]=F;thLamp(p,0,F-.55,-.4);
      /* under the house: a bench of tools, a chest under the front door, fodder for nobody, a water butt under a spout of bamboo */
      /* a chest to one side, out of the way of the bikes */const cx=-q*3.75,cz=.55;TTK.box(p,cx-.95,0,cz-.32,cx+.95,.62,cz+.32,v.chest,7,.4);p.box(cx-1.0,.62,cz-.36,cx+1.0,.69,cz+.36,0x5e452c,true);S.push([cx-1.0,cx+1.0,cz-.36,cz+.36]);TTK.basket(p,cx-.5,.69,cz,.26,0x7fa02c,mulberry(8));p.fd=[0,0,0,0];TTK.pot(p,cx+.45,.69,cz,.5,0xb4582f);
      TTK.box(p,-2.6,.76,Z0+.15,2.6,.83,Z0+.68,0x9a7850,7,.4);for(const x of[-2.4,0,2.4])for(const z of[Z0+.22,Z0+.60])p.tube([x,-.2,z],[x,.78,z],.04,.035,6,0x6b4c30);p.box(-2.1,.83,Z0+.24,-1.65,1.03,Z0+.52,0xc8452c,true);TTK.pot(p,2.1,.83,Z0+.42,.42,0x1f7f7c);S.push([-2.6,2.6,Z0+.1,Z0+.72]);p.geo(new THREE.TorusGeometry(.26,.075,8,18),C=>C.set(0x1c1d20),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(1.0,.10,Z0+1.0));
      p.tube([-q*4.6,0,Z0-.55],[-q*4.6,.95,Z0-.55],.36,.40,14,0x7a5636);for(const y of[.2,.7])p.tube([-q*4.6,y,Z0-.55],[-q*4.6,y+.06,Z0-.55],.385,.392,14,0x3a3430);p.tube([-q*4.6,.90,Z0-.55],[-q*4.6,.91,Z0-.55],.37,.37,14,0x3f5f5c,true);S.push([-q*4.6-.42,-q*4.6+.42,Z0-.97,Z0-.13]);
      HX.sale=[xe+q*.7,5.2,q*.4];HX.plate=[.95,F+1.75,Z1+.14];}};};}

/* ================= two huts and a covered walk ================= */
function thPairPlan(v){return s=>{const R=3.45,XC=6.0,cz=-.7,RE=4.75,m=.80,H0=2.28,F=.46,sd=v.sd,WX=XC-R,k=v.k,hue=v.cs,zB=-2.5,zF=4.9,GX=WX+.05,FX_=WX+.35,q=s.sd,yG=H0+.02,mg=.66;
  const top=(cx,x,z)=>H0+(RE-Math.hypot(x-cx,z-cz))*m-.02,inC=(x,z,r)=>Math.hypot(Math.abs(x)-XC,z-cz)<r,zp=cz-R*.30,hc=Math.sqrt((R-.1)**2-(zp-cz)**2),apex=H0+RE*m;
  return{seed:sd,wallC:v.wall,door:[0,zF],roofs:[[-XC-3.6,-XC+3.6,cz-3.6,cz+3.6],[XC-3.6,XC+3.6,cz-3.6,cz+3.6],[-GX,GX,zB,zF]],ok:(x,z)=>inC(x,z,R)||Math.abs(x)<FX_-.05&&z>zB&&z<zF-.02,bal:(x,z)=>!inC(x,z,R),
    decks:[[-FX_,FX_,zB,zF,F,F],[-XC-R,-WX,cz-R,cz+R,F,F,0,(x,z)=>inC(x,z,R)],[WX,XC+R,cz-R,cz+R,F,F,0,(x,z)=>inC(x,z,R)],[-1.0,1.0,zF-.2,zF+1.15,F,.05,'z']],grow:v.grow,lawn:28,
    levels:[{y:F,ch:2.35,trim:0x7a5636,amb:0x75654c,lampC:0xffcf8c,rooms:[{x0:WX-.2,x1:XC+R,z0:-6,z1:zp,void:true,wall:[5,0xdfe0c8],dado:[8,v.tile||0x5f9f9a]},{x0:WX-.2,x1:XC+R,z0:zp,z1:4,void:true,wall:[11,0]}],
      walls:[thWallIn(zp,hc,XC,.44,'the bathroom door',v.door)],zones:[[-XC-R,XC+R,cz-R,zF]],
      lamps:[[-XC,2.4,cz+.2,1.5],[-XC,1.8,cz-2.2,.9],[XC-.4,2.2,cz+1.2,1.3],[XC+2.4,1.0,zp+.4,.7],[XC,2.0,zp-1.1,1.1],[0,2.2,.2,1.1],[0,2.1,3.4,1.0]],
      spots:[{k:'bed',x:XC+1.25,z:zp+1.4,r:1.75},{k:'kettle',x:-XC,z:cz-2.2,r:1.5},{k:'keys',x:-WX-.95,z:cz+1.75,r:1.2},{k:'wardrobe',x:XC-1.6,z:cz+1.9,r:1.3}],start:[XC-.2,cz+.9,Math.PI-.2],
      furnish(c){const{b,g,e,r,L,B}=c,Ri=R-.12;
        for(const s1 of[-1,1]){const cx=s1*XC,A=thArc(cx,cz,R,Math.PI*.80),V=s1>0?{...v,wall:v.wall2,band:v.band2}:v;
          thSkin(c,A,{top:u=>{const[x,z]=A.at(u,.1);return top(cx,x,z);},out:thCoat(V,sd+s1*.1,1.02,.36),in:thInner(v),holes:[{u:A.of(-s1*Math.PI/2),w:1.0,y0:0,y1:2.06,k:'door'},{u:A.of(-s1*.34),w:1.45,y0:.72,y1:1.98,k:'win'},{u:A.of(s1*.62),w:1.45,y0:.72,y1:1.98,k:'win'},{u:A.of(s1*1.55),w:.95,y0:1.0,y1:1.9,k:'win'},{u:A.of(Math.PI-(s1<0?0:0)),w:.95,y0:1.32,y1:1.95,k:'win'}]});
          doorLeaf(B,0,{ax:'z',at:s1*WX},{a:cz-.5,b:cz+.5,y1:2.05,leaf:{hi:'a',s:s1,c:v.door,n:s1<0?'the kitchen door':'the bedroom door',k:s1<0?'front':'',top:1}});
          b.st(2);const n=36,P2=(a,f)=>[cx+Math.sin(a)*Ri*f,.03,cz+Math.cos(a)*Ri*f];for(let i=0;i<n;i++){const a=i/n*6.2832,d=(i+1)/n*6.2832;b.tri([cx,.03,cz],P2(a,.88),P2(d,.88),v.floor||0xb8764a);b.quad(P2(a,1.02),P2(d,1.02),P2(d,.88),P2(a,.88),i%2?0x8f4a2c:0xd8a468);}
          thThatch(B.p,b,F,{x:cx,z:cz,hw:RE,hd:RE,y:F+H0,m,sd:sd+s1*.07,n:8,raft:16});}
        thGable(B.p,b,F,{x0:-GX,x1:GX,z0:zB-.45,z1:zF+.35,y:F+yG,m:mg,sd});
        /* the back of the walk is woven, with a long bench against it and a shelf of jars over */
        {const S=thLine(FX_-.2,zB,-FX_+.2,zB);thSkin(c,S,{t:.14,top:()=>H0+.26,holes:[{u:FX_-.2,w:1.5,y0:1.15,y1:1.95,k:'gap'}].slice(1),out:[[.12,0x6b4c30,7,sd],[1.2,0xc8a262,8,sd],[1.55,0xffffff,2,v.band,1.2,1.55],[99,0xc8a262,8,sd]],in:[[.95,4,0x9a7a50],[1.0,0,THC.teal],[99,5,0xe6cc94]]});}
        THF.bench(b,0,zB+.10,0,1.55,hue[0]);b.solids.push([-1.6,1.6,zB,zB+.58]);THF.discs(b,-.9,1.72,zB+.085,0,4,k);THF.discs(b,.95,1.75,zB+.085,0,3,k+2);THF.mat(b,-1.2,1.2,-1.5,1.4,[hue[0],hue[1],hue[2],hue[3]]);THF.lantern(b,0,2.35,-.1,3.7,0x6a4426);
        /* the kitchen hut */
        THF.kitchen(b,-XC,cz-Ri+.50,0,1.42,r,{c:v.kit,gap:1,sink:-.1,stove:.92});THF.table(b,-XC-.3,cz+.75,.58,4,0x9a6a40);THF.mat(b,-XC-1.35,-XC+.75,cz-.3,cz+1.8,[hue[2],hue[1],hue[0],hue[3]],1);TTKb.bowl(b,-XC-.3,.74,cz+.75,.18,[0xe08a1e,0xc8321e,0xe8c030]);foodAt(g,'bread',-XC-.1,.75,cz+1.05,.24);foodAt(g,'cup-tea',-XC-.65,.75,cz+.6,.12);
        {const[x,z,a]=thOn(-XC,cz,Ri,1.08,.55);HF.pegs(b,x,z,a,hue[0]);}{const[x,z,a]=thOn(-XC,cz,Ri,-1.62,.55);THF.shelf(b,x,z,a,.44,r);}THF.basket(b,-XC-2.1,cz+1.75,.9,1);THF.basket(b,-XC-2.35,cz-1.45,.8,3);THF.lantern(b,-XC-.3,2.3,cz+.75,apex-.8,0x6a4426);THF.gourd(b,-XC,2.02,cz-2.1,3.6);
        /* the sleeping hut */
        THF.bed(b,g,XC+1.30,zp+.09,0,hue,{w:.80,sides:[1],h:2.35});THF.mat(b,XC-1.9,XC+.35,cz-.5,cz+1.75,[hue[0],hue[1],hue[3],hue[2]],1);{const[x,z,a]=thOn(XC,cz,Ri,-1.02,.7);THF.wardrobe(b,x,z,a,v.chest,.55);}THF.sling(b,XC-.55,cz+2.25,Math.PI*1.02,hue[2]);THF.carving(b,XC+2.55,.03,cz+1.5,-2.2,1.2);HF.pic(b,g,thView(v.pic),.7,XC+1.3,1.86,zp+.085,0);THF.lantern(b,XC-.5,2.3,cz+.9,apex-.9,0x6a4426);
        HFN.tin(b,XC+1.42,zp-.09,Math.PI);THF.basin(b,XC-1.35,zp-.09,Math.PI,THC.clay);HF.loo(b,XC,cz-Ri+.16,0);THF.gourd(b,XC,2.0,zp-1.0,3.4);HF.rug(b,XC-.6,XC+.6,zp-1.2,zp-.3,hue[1],hue[2]);
        /* the end of the walk, looking out */
        for(const x of[-1,1])THF.sling(e,x*1.85,zF-1.15,-x*.10,hue[x>0?0:2],.001),L.rects.push([x*1.85-.36,x*1.85+.36,zF-1.6,zF-.7]);e.tube([-1.85,0,zF-2.15],[-1.85,.42,zF-2.15],.05,.04,7,0x5e452c);e.tube([-1.85,.42,zF-2.15],[-1.85,.46,zF-2.15],.24,.24,16,0x9a6a40,true);TTK.pot(e,-1.85,.46,zF-2.15,.22,0xb4582f);L.rects.push([-2.05,-1.65,zF-2.35,zF-1.95]);
        const P2=[[-FX_,cz+R-.35],[-FX_,zF],[-1.0,zF],[1.0,zF],[FX_,zF],[FX_,cz+R-.35]];P2.forEach((a,i)=>{if(i&&i<5){thPost(e,a[0],a[1],-1.2,Math.abs(a[0])<2?H0+.35:1.0,k+i,.08);L.rects.push([a[0]-.08,a[0]+.08,a[1]-.08,a[1]+.08]);}const d=P2[i+1];if(!d||i===2)return;thRail(e,a,d,0,.84);L.rects.push([Math.min(a[0],d[0])-.06,Math.max(a[0],d[0])+.06,Math.min(a[1],d[1])-.06,Math.max(a[1],d[1])+.06]);});for(const s1 of[-1,1])L.rects.push([s1*FX_-.08,s1*FX_+.08,zB,cz-R*.55]);}}],
    outside(p,B){const S=HX.solid;for(const s1 of[-1,1]){const O=ttPath(R+.42,R+.42,R+.40,8).map(a=>[a[0]+s1*XC,a[1]+cz,a[2]]);TTK.ring(p,O,O,-1,F-.10,v.foot||0x8f4327,1,sd);const I=ttPath(R+.1,R+.1,R+.08,8).map(a=>[a[0]+s1*XC,a[1]+cz,a[2]]);TTK.ring(p,O,I,F-.10,F-.05,0xb98458,1,sd);
        /* posts under the eaves all the way round, but for the side the walk's on */
        for(let i=0;i<12;i++){const a=(i+.5)/12*6.2832,x=s1*XC+Math.sin(a)*(RE-.35),z=cz+Math.cos(a)*(RE-.35);if(Math.abs(x)<FX_+.55)continue;thPost(p,x,z,-1,F+H0+.12,k+i,.07);S.push([x-.09,x+.09,z-.09,z+.09]);}
        for(let i=0;i<40;i++){const a=i/40*6.2832,x=s1*XC+Math.sin(a)*(R+.3),z=cz+Math.cos(a)*(R+.3);if(Math.abs(x)>FX_)S.push([x-.15,x+.15,z-.15,z+.15]);}}
      for(let i=0;i<Math.round((zF-zB)/.21)+1;i++){const z=zB-.08+i*.21;const w=Math.abs(z-cz)<R?Math.max(0,XC-Math.sqrt(R*R-(z-cz)**2))-.05:9,x=Math.min(FX_+.05,w);TTK.box(p,-x,F-.10,z,x,F,z+.20,i%3?0x9a7850:0x8a6a44,7,.2+(i%7)*.09);}TTK.box(p,-FX_,-1,zB,FX_,F-.1,zB+.1,0x8f4327,1,sd);TTK.box(p,-FX_,-1,zF-.1,FX_,F-.1,zF,0x8f4327,1,sd);for(const s1 of[-1,1])TTK.box(p,s1*FX_-.05,-1,1.6,s1*FX_+.05,F-.1,zF,0x8f4327,1,sd);
      thSteps(p,'z',-1.0,1.0,zF+.02,zF+1.15,F,.05);for(const s1 of[-1,1]){thJar(p,s1*1.45,0,zF+.55,.95,s1>0?0xb4582f:0x2c3f8f);S.push([s1*1.45-.3,s1*1.45+.3,zF+.25,zF+.85]);thLamp(p,s1*1.0,F+1.95,zF-.10);HX.lamps[HX.lamps.length-1][3]=F;}
      thShed(p,B.shed,k);HX.sale=[q*4.6,zF+1.1,q*.5];HX.plate=[-WX+.13,F+1.62,cz+.95,Math.PI/2];
      for(let i=0;i<20;i++){const x=q*3.4+(i%7)*.19*q,y=.09+Math.floor(i/7)*.17;p.tube([x,y,-5.2],[x,y,-4.6],.085,.08,7,i%3?0x7a5636:0x6b4c30,true);}
      for(const[x,z,w]of[[-8.4,8.2,2.0]]){const u=q*x;TTK.box(p,u-w/2,.34,z-.2,u+w/2,.44,z+.2,0x7a5a3a,7,.3);for(const t of[-.35,.35])p.tube([u+w*t,-.3,z],[u+w*t,.36,z],.16,.14,8,0x6b4c30);p.seat(u-.4,z,Math.PI,.45,true);p.seat(u+.4,z,Math.PI,.45,true);S.push([u-w/2,u+w/2,z-.2,z+.2,1]);}}};};}

/* ================= the seven of them ================= */
thHomePut('thhut1',thRoundPlan({R:4.75,sd:.2731,k:1,wall:0xc8743f,band:.31,foot:0x7c3a22,door:0x1f7f7c,kit:0xd9a05c,cs:[THC.red,THC.cream,THC.blue,THC.gold],chest:THC.teal,pic:1,sling:THC.red,grow:[['ttacacia',-13,-10,8.4],['ttaloe',6.6,8.2,1.2],['ttaloe',7.5,7.2,.9],['ttbushdry',-9.5,-3.5,1.1],['ttbushthorn',13.5,-9,1.8]]}));
thHomePut('thhut5',thRoundPlan({R:4.0,sd:.6127,k:4,bed:.80,m:.80,wall:0xe6c48c,band:.77,foot:0xa8532e,line:0x2c3f8f,dado:0xd8b078,door:0x2c3f8f,kit:0xc8743f,cs:[THC.teal,THC.cream,THC.gold,THC.red],chest:THC.gold,pic:4,tile:0x4f7fa8,grow:[['ttbottle',12.5,-12.5,8.5],['ttacacia',-14,10,7.2],['ttaloe',5.6,7.4,1.1],['ttbushdry',9.2,-3,1.0]]}));
thHomePut('thhut2',thStiltPlan({sd:.3519,k:2,wall:0xb98a4a,wall2:0xd0a55e,band:.09,door:0xb4582f,kit:0xd9a05c,cs:[THC.blue,THC.cream,THC.red,THC.gold],chest:0x1f7f7c,pic:0,grow:[['ttacacia',-13,-9,8.8],['ttbushbanana',-8.6,-5.4,2.6],['ttbushbanana',-9.4,-3.4,2.3],['ttaloe',10.6,1.6,1.2]]}));
thHomePut('thhut4',thStiltPlan({sd:.8143,k:5,wall:0xa8763e,wall2:0xc8985a,band:.63,door:0x1f7f7c,line:0xc8452c,dado:0xb08a58,kit:0xb9583a,cs:[THC.gold,THC.teal,THC.cream,THC.red],chest:0xc8452c,pic:3,tile:0xc88a5a,grow:[['ttbottle',-14,-11,9.2],['ttbushthorn',-9.4,-2,1.7],['ttaloe',7.4,8.4,1.3],['ttbushdry',-8.2,8.6,1]]}));
thHomePut('thhut3',thPairPlan({sd:.4417,k:3,wall:0xd99a4c,wall2:0xb9583a,band:.12,band2:.55,door:0x2c3f8f,kit:0xc8743f,cs:[THC.red,THC.gold,THC.teal,THC.cream],chest:THC.blue,pic:2,grow:[['ttacacia',-14.5,-10.5,8.6],['ttaloe',4.2,7.4,1.2],['ttaloe',-4.6,7.8,1.0],['ttbushbanana',0,-5.6,2.4],['ttbushdry',10.8,6.4,1.1]]}));
thHomePut('thhut6',thPairPlan({sd:.7253,k:6,wall:0xefdcb4,wall2:0x2f6f74,band:.41,band2:.88,foot:0x7c3a22,line:0xe2a22e,door:0xc8452c,kit:0xe0b06a,cs:[THC.blue,THC.cream,THC.gold,THC.teal],chest:THC.red,pic:5,tile:0x4f7fa8,grow:[['ttacacia',15,-11,9.2],['ttbottle',-9.5,-13,7.6],['ttaloe',-4.4,7.6,1.3],['ttbushthorn',0,-6,1.7]]}));

/* ================= the painted house in Halumeca =================
   two floors of painted earth on Slow Street: a kitchen you walk straight into, a bedroom and a tub upstairs, and the roof of the ground
   floor at the back to sit out on under a cloth, with all the other roofs for company */
const thTownPlan=s=>{const PA=[5,0xefdcb4],TL=[2,0xb8643c],BD=[1,0x9a7044],W=[11,0],DA=[5,0x2f7f7c],T=[8,0xc87848],D=0x2c3f8f,EW={out:1,t:.34,y0:-.6};
  return{seed:.5813,wallC:0xc8743f,wallS:1,roofs:[[-4.9,4.9,-4.6,4.3],s.shed],door:[-1.4,5],
    stairs:{x0:3.42,x1:4.46,z0:2.4,z1:-1.5,ya:.12,yb:3.3,rail:3.4},flats:[[-5,10,4.3,7.6],[5,10,-4.2,7.6]],
    levels:[{y:.12,fy:.12,ch:2.86,trim:0x7a5636,amb:0x78684c,lampC:0xffd092,rooms:[{x0:-4.6,x1:4.6,z0:-4.2,z1:4.0,floor:TL,wall:W,dado:DA,ceil:0xd8b88a}],
      walls:[{...EW,ax:'x',at:4.17,a:-4.6,b:4.6,ea:.34,eb:.34,top:3.2,h:[hDoor(-1.9,-.95,{hi:'a',s:-1,c:D,n:'the front door',k:'front',top:1},{fc:0x7a5636}),hWin(.3,2.0,.8,2.1,{n:3,fc:0x7a5636}),hWin(-4.0,-2.9,.9,2.0,{n:2,fc:0x7a5636})]},{...EW,ax:'x',at:-4.37,out:-1,a:-4.6,b:4.6,ea:.34,eb:.34,top:3.2,h:[hWin(-2.9,-1.5,1.12,2.05,{n:2,fc:0x7a5636})]},{...EW,ax:'z',at:-4.77,out:-1,a:-4.2,b:4.0,top:3.2,h:[hWin(-.4,1.0,.9,2.05,{n:2,fc:0x7a5636})]},{...EW,ax:'z',at:4.77,a:-4.2,b:4.0,top:3.2},{ax:'z',at:3.36,t:.1,a:-1.5,b:1.7,fin:[4,0x9a7a50],ghost:1}],
      solid:[[3.31,3.42,-1.6,1.7],[3.31,4.6,-1.65,-1.52]],zones:[[-4.6,4.6,-4.2,4.2]],lamps:[[-1.4,2.2,1.4,1.4],[-2.2,2.0,-2.6,1.2],[1.4,2.1,-2.2,1.2],[1.4,2.2,2.4,1.0],[4.0,2.4,2.8,.6]],spots:[{k:'kettle',x:-2.2,z:-3.5,r:1.5},{k:'keys',x:-.3,z:3.5,r:1.1}],
      furnish({b,g,e,r}){const cs=[THC.red,THC.gold,THC.cream,THC.teal];THF.kitchen(b,-2.2,-4.18,0,1.75,r,{c:0xd99a4c,gap:1,sink:0,stove:1.2});THF.table(b,-1.7,.1,.62,4,0x9a6a40);TTKb.bowl(b,-1.7,.74,.1,.19,[0xe08a1e,0xc8321e,0xe8c030]);foodAt(g,'bread',-1.35,.75,.35,.24);foodAt(g,'cup-tea',-2.0,.75,.35,.12);THF.mat(b,-3.0,-.4,-1.3,1.5,[THC.cream,THC.red,THC.teal,THC.gold],1);
        HF.pegs(b,-.25,3.98,Math.PI,THC.blue);THF.bench(b,3.28,.35,-Math.PI/2,1.05,THC.teal);b.solids.push([2.8,3.3,-.75,1.45]);THF.shelf(b,1.6,-4.18,0,.62,r);THF.basket(b,2.75,-3.75,1.0,0);THF.sling(b,1.2,-2.4,Math.PI*.15,THC.red);THF.sling(b,2.5,-2.2,-Math.PI*.12,THC.blue);THF.mat(b,.7,3.0,-3.2,-1.2,cs);THF.carving(b,-4.2,.03,3.5,2.4,1.25);THF.basket(b,-4.15,-1.2,.9,1);thJarIn(b,-4.1,2.6,1.0,THC.clay);
        THF.discs(b,-4.585,1.75,2.4,Math.PI/2,5,3);HF.pic(b,g,thView(2),1.1,3.30,1.72,.3,-Math.PI/2);HF.pic(b,g,thView(1),.8,-3.4,1.65,3.975,Math.PI);THF.lantern(b,-1.7,2.0,.1,2.86);THF.gourd(b,-2.2,2.0,-2.9,2.86);THF.gourd(b,1.9,2.05,-2.2,2.86);THF.beams(b,-4.6,4.6,-4.2,4.0,2.86,9);hStair(b,g,2.86);HF.curtain(b,'x',3.98,.3,2.0,.62,2.2,-1,0xc8452c);HF.curtain(b,'z',-4.58,-.4,1.0,.75,2.15,1,0xe2a22e);}},
     {y:3.3,fy:3.3,ch:2.6,trim:0x7a5636,amb:0x78684c,lampC:0xffd092,bal:null,rooms:[{x0:-4.6,x1:4.6,z0:-.5,z1:4.0,floor:BD,wall:W,ceil:0xe0c090},{x0:1.3,x1:4.6,z0:-4.2,z1:-.5,floor:[2,0xc89868],wall:PA,dado:T,ceil:0xe0c090}],
      walls:[{...EW,y0:undefined,ax:'x',at:4.17,a:-4.6,b:4.6,ea:.34,eb:.34,top:2.86,h:[hWin(-3.8,-2.1,.7,2.0,{n:3,fc:0x7a5636}),hWin(.2,1.9,.7,2.0,{n:3,fc:0x7a5636})]},{...EW,y0:undefined,ax:'z',at:-4.77,out:-1,a:-.5,b:4.0,ea:.17,top:2.86,h:[hWin(1.2,2.6,.8,2.0,{n:2,fc:0x7a5636})]},{...EW,y0:undefined,ax:'z',at:4.77,a:-4.2,b:4.0,top:2.86,h:[hWin(-3.4,-2.5,1.2,2.0,{fc:0x7a5636})]},{...EW,y0:undefined,ax:'x',at:-4.37,out:-1,a:1.3,b:4.6,ea:.17,eb:.34,top:2.86,h:[hWin(2.5,3.5,1.25,2.0,{fc:0x7a5636})]},
        {...EW,y0:undefined,ax:'x',at:-.5,out:-1,a:-4.6,b:1.13,ea:.34,top:2.86,h:[hDoor(-.9,.05,{hi:'a',s:-1,c:D,n:'the roof door',glass:1},{y1:2.1,k:'glass',fc:0x7a5636}),hWin(-3.7,-1.9,.6,2.0,{n:3,fc:0x7a5636})]},{...EW,y0:undefined,ax:'z',at:1.3,out:-1,a:-4.2,b:-.5,ea:.17,top:2.86},{ax:'x',at:-.5,a:1.3,b:3.42,h:[hDoor(1.75,2.6,{hi:'a',s:-1,c:D,n:'the bathroom door'},{fc:0x7a5636})]},{ax:'x',at:-1.55,t:.1,a:3.36,b:4.6},{ax:'z',at:3.36,t:.1,a:-1.55,b:2.5}],
      zones:[[-4.6,4.6,-.6,4.0],[1.3,4.6,-4.2,-.4],[-4.6,1.2,-4.2,-.3],[3.36,4.6,-1.55,4]],solid:[[-4.75,1.2,-4.6,-4.25],[-4.95,-4.55,-4.5,-.6],[3.31,3.42,-1.55,2.5]],
      lamps:[[-1.6,2.1,1.8,1.4],[1.9,2.0,1.6,1.1],[-4.0,1.0,.4,.7],[2.8,2.1,-2.6,1.2],[-1.8,2.2,-2.4,1.0]],spots:[{k:'bed',x:-3.3,z:1.9,r:1.8},{k:'wardrobe',x:1.7,z:.3,r:1.3}],start:[-1.0,1.9,.4],
      furnish({b,g,e,r}){const cs=[THC.teal,THC.cream,THC.red,THC.gold];THF.bed(b,g,-4.58,1.9,Math.PI/2,cs,{w:.88,sides:[1],h:2.3});THF.wardrobe(b,.55,-.31,0,THC.red,.6);THF.mat(b,-2.1,1.8,.6,3.2,[THC.blue,THC.cream,THC.red,THC.gold]);THF.sling(b,1.0,3.2,Math.PI*.95,THC.gold);THF.basket(b,2.5,3.5,.95,2);THF.shelf(b,3.29,1.5,-Math.PI/2,.55,r);THF.lantern(b,-1.0,1.95,1.9,2.6);THF.gourd(b,1.8,1.95,1.6,2.6);THF.discs(b,-.7,1.6,3.985,Math.PI,4,2);THF.beams(b,-4.6,4.6,-.4,4.0,2.6,9);HF.curtain(b,'x',3.98,-3.8,-2.1,.5,2.1,-1,0x2c3f8f);HF.curtain(b,'x',3.98,.2,1.9,.5,2.1,-1,0x2c3f8f);HF.curtain(b,'z',-4.58,1.2,2.6,.6,2.1,1,0xc8452c);
        HFN.tin(b,2.4,-4.18,0);THF.basin(b,1.48,-2.4,Math.PI/2,THC.teal);HF.loo(b,4.58,-2.1,-Math.PI/2);HF.rug(b,2.0,3.3,-2.6,-1.6,THC.cream,THC.red);THF.gourd(b,2.8,2.0,-2.6,2.6);THF.basket(b,4.15,-3.75,.8,2);
        /* the roof out at the back */
        for(let i=0;i<27;i++)TTK.box(e,-4.55+i*.215,-.10,-4.2,-4.55+i*.215+.205,.02,-.68,i%3?0xc69a68:0xb88a58,1,.3+i*.03);THF.bench(e,-4.42,-2.4,Math.PI/2,1.3,THC.blue,.02);b.solids.push([-4.5,-3.9,-3.75,-1.05]);THF.sling(e,-1.6,-1.7,Math.PI*.95,THC.red,.02);THF.sling(e,-.1,-1.75,Math.PI*1.08,THC.gold,.02);b.solids.push([-2.0,-1.25,-2.1,-1.3],[-.5,.3,-2.15,-1.35]);e.tube([-2.6,.02,-3.2],[-2.6,.40,-3.2],.05,.05,7,0x5e452c);e.tube([-2.6,.40,-3.2],[-2.6,.44,-3.2],.42,.42,18,0x9a6a40,true);TTK.pot(e,-2.6,.44,-3.2,.24,0x1f7f7c);b.solids.push([-2.9,-2.3,-3.5,-2.9]);
        for(const x of[-4.4,.95])for(const z of[-4.1,-.75])TTK.pole(e,x,z,0,z<-2?2.25:2.62,.05);TTK.cloth(e,[-4.7,2.62,-.62],[1.12,2.62,-.62],[1.12,2.25,-4.35],[-4.7,2.25,-4.35],THC.gold,.21,.28);for(let k=0;k<3;k++)TTK.pot(e,.75-(k%2)*.1,.02,-3.9+k*.62,.55+.14*(k%2),[0xb4582f,0x1f7f7c,0xd8b078][k]);b.solids.push([.45,1.1,-4.2,-2.3]);}}],
    outside(p,B){const S=HX.solid,X=4.94,F=4.34,K=-4.54,sd=.5813,A=ttPath(X+.04,(F-K)/2+.04,.06,2).map(q=>[q[0],q[1]+(F+K)/2,q[2]]),ring=(y0,y1,c,k,o,P_)=>TTK.ring(p,(P_||A).map(q=>[q[0]*(1+(o||0)/X),(q[1]-(F+K)/2)*(1+(o||0)/4.4)+(F+K)/2,q[2]]),(P_||A).map(q=>[q[0]*(1+(o||0)/X),(q[1]-(F+K)/2)*(1+(o||0)/4.4)+(F+K)/2,q[2]]),y0,y1,c,k,sd,k===2?0:undefined,k===2?1:undefined);
      for(const x of[-1,1])for(const[z0,z1]of[[K-.005,-4.15],[3.95,F+.005]])TTK.box(p,x>0?X-.02:-X-.012,-.6,z0,x>0?X+.012:-X+.02,x<0&&z0<0?3.3:6.12,z1,0xc8743f,1,sd);ring(-.7,.42,0x7c3a22,1,.02);/* painted bands: one between the floors, broken by nothing; one at the very top */ring(3.0,3.42,0xffffff,2,.015);
      /* great painted shapes either side of the door and round the windows */
      const at=(ax,P0,s,u,y,o)=>ax==='x'?[u*s,y,P0+(o||.03)*s]:[P0+(o||.03)*s,y,-u*s],tri=(ax,P0,s,a,b,c,col)=>p.tri(at(ax,P0,s,...a),at(ax,P0,s,...b),at(ax,P0,s,...c),col,[[a[0],a[1]+1.2,1,sd],[b[0],b[1]+1.2,1,sd],[c[0],c[1]+1.2,1,sd]]),sun=(ax,P0,s,x,y,R,c,c2)=>{const n=16;for(let i=0;i<n;i++){const a=i/n*6.283,d=(i+.5)/n*6.283,h=(i-.5)/n*6.283;tri(ax,P0,s,[x+Math.cos(h)*R*.62,y+Math.sin(h)*R*.62],[x+Math.cos(d)*R*.62,y+Math.sin(d)*R*.62],[x+Math.cos(a)*R,y+Math.sin(a)*R],i%2?c:c2);tri(ax,P0,s,[x,y],[x+Math.cos(h)*R*.52,y+Math.sin(h)*R*.52],[x+Math.cos(d)*R*.52,y+Math.sin(d)*R*.52],i%2?0xefe0bd:c2);}};
      sun('x',F,1,3.55,1.75,.78,0x1f7f7c,0xe2a22e);sun('x',F,1,-.85,4.75,.72,0x2c3f8f,0xe2a22e);sun('x',F,1,3.4,4.75,.60,0x1f7f7c,0xefe0bd);for(let i=0;i<7;i++){const x=-4.5+i*.62;if(x>-2.3)break;tri('x',F,1,[x,.45],[x+.56,.45],[x+.28,.85],i%2?0x2c3f8f:0xefe0bd);}
      for(const[ax,P0,s,L]of[['z',X,1,[-2.2,1.0]],['z',-X,-1,[-2.6,2.9]],['x',K,-1,[-2.6,3.95]]])for(const u of L)sun(ax,P0,s,u,1.75,.74,u>0?0x1f7f7c:0x2c3f8f,0xe2a22e);
      for(const[a,c]of[[-3.8,-2.1],[.2,1.9]]){for(let i=0;i<8;i++){const w=(c-a+.3)/8,x=a-.15+i*w;tri('x',F,1,[x,5.42],[x+w,5.42],[x+w/2,5.72],i%2?0xefe0bd:0x1f7f7c);tri('x',F,1,[x+w,3.88],[x,3.88],[x+w/2,3.58],i%2?0x1f7f7c:0xefe0bd);}}
      /* parapets: round the back roof, and round the top with horns at the corners */
      for(const[x0,x1,z0,z1]of[[-X,1.2,K,K+.28],[-X,-X+.28,K,-.6]]){TTK.box(p,x0,3.2,z0,x1,4.15,z1,0xc8743f,1,sd);TTK.box(p,x0-.04,4.15,z0-.04,x1+.04,4.22,z1+.04,0xf0e2c4,1,sd);}
      const top=6.12,Q=[[-X,X,F-.28,F],[X-.28,X,K,F],[1.0,X,K,K+.28],[1.0,1.28,K,-.6],[-X,1.2,-.72,-.44],[-X,-X+.28,-.6,F]];for(const[x0,x1,z0,z1]of Q){TTK.box(p,x0,top-.02,z0,x1,top+.62,z1,0xc8743f,1,sd);TTK.box(p,x0-.03,top+.62,z0-.03,x1+.03,top+.68,z1+.03,0xf0e2c4,1,sd);}TTK.box(p,-X+.1,top-.02,-.6,X-.1,top+.06,F-.1,0xc69a68,1,sd);TTK.box(p,1.1,top-.02,K+.1,X-.1,top+.06,-.6,0xc69a68,1,sd);
      for(const[x,z]of[[-X+.14,F-.14],[X-.14,F-.14],[X-.14,K+.14],[-X+.14,-.58],[1.14,K+.14]]){p.fd=[0,3,1,sd];p.tube([x,top+.6,z],[x,top+1.15,z],.22,.05,9,0xefe0bd,true);p.fd=[0,0,0,0];}for(let x=-X+.8;x<X;x+=1.1)p.tube([x,top-.3,F-.1],[x,top-.3,F+.34],.055,.05,6,0x6b4c30,true);thJar(p,-3.6,top+.06,1.2,.9,0xb4582f);thJar(p,-2.9,top+.06,.9,.7,0x1f7f7c);
      /* front step, bench, lamps, somewhere for the bike */
      TTK.box(p,-2.15,-.4,F-.1,-.7,.10,F+.75,0xa07a58);TTK.box(p,2.2,-.3,F+.1,4.3,.44,F+.58,0xb98458,1,.2);p.seat(2.75,F+.30,Math.PI,.46,true);p.seat(3.75,F+.30,Math.PI,.46,true);S.push([2.2,4.3,F+.05,F+.6]);thLamp(p,-2.2,2.0,F+.28);p.tube([-2.2,2.33,F],[-2.2,2.33,F+.32],.02,.02,5,0x4a3420);thLamp(p,-.62,2.0,F+.28);p.tube([-.62,2.33,F],[-.62,2.33,F+.32],.02,.02,5,0x4a3420);thJar(p,-3.4,0,F+.45,.95,0x2c3f8f);S.push([-3.7,-3.1,F+.15,F+.75]);
      thShed(p,B.shed,2);HX.sale=[4.9,6.9,.1];HX.plate=[-2.62,1.62,F+.045];}};};
THF.beams=(b,x0,x1,z0,z1,ch,n)=>{b.m=null;b.st(7);for(let k=0;k<n;k++){const x=lerp(x0,x1,(k+.5)/n);b.tube([x,ch-.07,z0],[x,ch-.07,z1],.075,.07,7,k%2?0x7a5636:0x6b4c30);}};
const thJarIn=(b,x,z,s,c)=>{b.m=null;b.st(5);const p=[[.0,.16],[.15,.30],[.40,.34],[.62,.22],[.72,.17],[.78,.21]];for(let i=1;i<p.length;i++)b.tube([x,p[i-1][0]*s,z],[x,p[i][0]*s,z],p[i-1][1]*s,p[i][1]*s,16,c);b.st(7);b.tube([x,.78*s,z],[x,.82*s,z],.23*s,.23*s,14,THC.wood,true);b.shade(x,z,1.1*s,1.1*s,.5);b.solid(x,z,.28*s,.28*s);};
thHomePut('thtown',thTownPlan);
