/* ---------- Dalmalio: its towns ----------
   Fetched when you come near. Every plot is worked out at the start (dmPlots in js/am/dalmalio.js); this puts the houses up on them.
   Each 90 m square of a town has a plain version that's always there, windows painted on, and a proper one with real reveals,
   shutters, balconies, tiles and washing, built a house at a time once you're within DM_HI of it and dropped again further off.
     dmMat           the paint for all of it: fA = [u, v, kind, seed], fB = [wall width, wall height]. Kinds: 0 plain, 1 stucco, 2 stucco with
                     windows painted on, 3 roof tiles, 4 a pane, 5 louvres, 6 stone, 7 paving, 8 stone with windows painted on, 9 a lamp, 10 a lit room
     DMK             the kit: face() a wall with openings, shutters() roof() arch() dome() awning() pot(), for later workers to use too
     dmStatic(b,x,z,y,rot,far)  a one-off thing built with a GB(true) as a mesh that's drawn when it's near enough */
const DM_HI=185,DM_OFF=250;
const dmMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,shininess:1}),{photo:'own',key:'dmtown',uniforms:{uNames:{value:fasciaT},uSky:skyU.hor},vert:'attribute vec4 fA;attribute vec2 fB;varying vec4 vA;varying vec2 vB;',vertMain:'vA=fA;vB=fB;',
  frag:FACADE_FRAG+`
vec3 stucco(vec3 c,vec2 p,float sd,vec2 a){float n=vn(p*.45+sd*30.),m=vn(p*1.7+sd*11.),k=vn(p*vec2(5.,1.1)+sd*3.);c*=.88+.15*n+.07*m;c=mix(c,c*vec3(.80,.74,.66),smoothstep(.62,.9,k)*smoothstep(-.2,2.4,p.y)*.30);
  c=mix(c,vec3(.55,.48,.38),smoothstep(1.1,-.1,p.y+m*.7)*.38);float gone=step(fract(sd*37.),.30)*smoothstep(.77,.785,vn(p*.62+sd*50.)*.7+m*.3);if(gone>.0){vec3 st=vec3(.60,.48,.36)*(.72+.5*h21(floor(vec2(p.x/.3+.5*mod(floor(p.y/.1),2.),p.y/.1))));c=mix(c,st,gone*.85);}return c*(.95+.08*vn(p*14.));}
vec3 stones(vec3 c,vec2 p,float sd,vec2 a){float row=floor(p.y/.29+vn(vec2(p.x*.5,p.y*.8))*.35),w=.34+.30*h21(vec2(row,sd*9.));float x=p.x+h21(vec2(row,3.))*4.;vec2 q=vec2(x/w,p.y/.29+vn(vec2(p.x*.5,p.y*.8))*.35),e=abs(fract(q)-.5);float f=smoothstep(.5,.1,max(a.x/w,a.y/.29)),r=h21(floor(q)+sd);
  c*=(.84+.24*vn(p*.4+sd*9.))*(1.+f*((r-.5)*.26-.30*smoothstep(.42,.5,max(e.x,e.y))));return mix(c,c*vec3(1.12,.94,.72),step(.7,r)*f*.35)*(.93+.12*vn(p*8.));}`,
  color:`{gE=vec3(0.);float st=floor(vA.z+.01),sd=vA.w;vec2 p=vA.xy,a=fwidth(p)*.75+1e-4,B=vB;vec3 c=diffuseColor.rgb;vec3 V=normalize(cameraPosition-vWP),N=normalize(cross(dFdx(vWP),dFdy(vWP))+vec3(1e-9));
  if(st<.5)c*=.90+.16*vn(vWP.xz*2.3+vWP.y*3.);
  else if(st<2.5||st>7.5&&st<8.5){bool rock=st>7.5;c=rock?stones(c,p,sd,a):stucco(c,p,sd,a);{if(rock)phM(c,p,3,1.);else phM(c,p,1,1.);};
    if(st>1.5&&p.y>0.){   /* windows painted where the real ones are */
      float n=max(2.,floor(B.x/2.6+.5)),bw=B.x/n,ix=floor(p.x/bw),fl=p.y<3.5?0.:1.+floor((p.y-3.5)/3.05),y0=fl<.5?0.:3.5+(fl-1.)*3.05;vec2 q=vec2(p.x-(ix+.5)*bw,p.y-y0);
      if(p.y<B.y-.4){bool g=fl<.5;vec2 wc=g?vec2(0.,1.35):vec2(0.,1.68),wh=g?vec2(.72,1.35):vec2(.46,.73);float w=rc(q,wc,wh,a);vec3 sh=mix(vec3(.16,.30,.22),mix(vec3(.30,.20,.12),vec3(.17,.33,.42),step(.6,fract(sd*17.))),step(.45,fract(sd*17.)));if(fract(sd*5.)<.0)sh=vec3(.18,.42,.70);
        c=mix(c,vec3(.80,.75,.64),rc(q,wc,wh+.10,a)*.7);if(!g)c=mix(c,sh,rc(q,wc+vec2(wh.x+.27,0.),vec2(.23,wh.y),a)+rc(q,wc-vec2(wh.x+.27,0.),vec2(.23,wh.y),a));vec3 k=gE,pn=pane(V,N,ix+fl*7.+sd*101.,.5,q.y/3.);vec3 l=gE-k;c=mix(c,g?mix(pn,sh*.7,.6):pn,w);gE=k+l*w;}}
    gE+=c*vec3(1.,.72,.42)*uNight*.30*smoothstep(6.5,.6,p.y);}
  else if(st<3.5){   /* roof tiles: rounded channels running down the slope, a row every 38 cm */
    float ty=.25,u=p.x/ty,row=floor(p.y/.38),f=smoothstep(.55,.12,a.x/ty),r=h21(vec2(floor(u),row)+sd*7.),cv=abs(fract(u)-.5)*2.;c*=.80+.24*vn(p*.5+sd*20.);c=mix(c,c*vec3(1.18,1.05,.86),step(.72,r)*.8*f);c*=1.+f*((r-.5)*.30+.26*(1.-cv*cv)-.34*smoothstep(.72,1.,cv)-.30*smoothstep(.16,.0,fract(p.y/.38)));
    c=mix(c,vec3(.52,.50,.36),smoothstep(.66,.9,vn(p*1.1+sd*13.))*.4);}
  else if(st<4.5){vec3 pn=pane(V,N,sd*97.+floor(vWP.y/3.),.52,p.y);c=pn*mix(1.,.9,vn(p*3.));float cur=smoothstep(.30,.36,abs(p.x-.5))*step(.35,fract(sd*31.));c=mix(c,vec3(.78,.74,.66)*(.35+.5*(1.-uNight)),cur*.55);gE*=1.-.4*cur;}
  else if(st<5.5){float s=fract(p.y/.075),f=smoothstep(.05,.015,a.y);c*=.92+.12*vn(p*vec2(9.,2.)+sd*9.);c*=1.+f*(.30*s-.38*smoothstep(.75,1.,s));float ed=min(min(p.x,B.x-p.x),min(p.y,B.y-p.y));c=mix(c,diffuseColor.rgb*.95,smoothstep(.075,.06,ed));}
  else if(st<6.5)c=stones(c,p,sd,a);
  else if(st<7.5){c*=.60;vec2 q=p/vec2(.62,.62);q.x+=.5*mod(floor(q.y),2.);float f=smoothstep(.5,.1,max(a.x,a.y)/.62);vec2 e=abs(fract(q)-.5);c*=(.90+.14*vn(p*.23))*(1.+f*((h21(floor(q)+3.)-.5)*.20-.22*smoothstep(.455,.5,max(e.x,e.y))));gE+=c*vec3(1.,.74,.45)*uNight*.10;}
  else if(st<9.5){gE+=vec3(1.,.80,.50)*(.25+1.0*uNight)*c;}
  else{   /* a room behind an opening: shelves and a warm light */
    vec2 it=vec2(p.x/.5,p.y/.55);it.x+=h21(vec2(floor(it.y),sd*61.))*3.;vec2 ii=floor(it),iq=fract(it)-vec2(.5,0.);float ob=step(abs(iq.x),.20+.2*h21(ii+sd))*step(iq.y,.35+.5*h21(ii*1.7+sd))*step(.25,h21(ii+sd*5.));vec3 r=vec3(1.,.80,.54)*(.36+.32*vn(p+sd*20.));r=mix(r,hue(h21(ii+sd*9.))*.4+.1,ob*.75);c=c*r*(.5+.2*p.y);gE+=r*uNight*step(.3,fract(sd*91.))*.75;}
  if(st<.5)phAuto(c);else if(st>2.5&&st<3.5)phM(c,p,8,1.);else if(st>4.5&&st<5.5)phM(c,p,2,.7);else if(st>5.5&&st<7.5)phM(c,p,3,1.);
  diffuseColor.rgb=c*(1.-uRain*.16);}`,emissive:'totalEmissiveRadiance+=gE;'});

/* the same, laid on top of something flat: lines and patterns in a pavement */
const dmMatO=dmMat.clone();dmMatO.onBeforeCompile=dmMat.onBeforeCompile;dmMatO.customProgramCacheKey=dmMat.customProgramCacheKey;dmMatO.polygonOffset=true;dmMatO.polygonOffsetFactor=-3;dmMatO.polygonOffsetUnits=-40;
const DMCOL={wall:[[0xd8a860,0xc97f56,0xdca08a,0xe8d9b6,0xe6c98a,0xd2935e,0xe9ddc4,0xcf8a72],[0xc9b792,0xbfa983,0xd2c19c,0xb8a27e],[0xe8a494,0xf0d284,0xa9cbd2,0xb4d0aa,0xefe6d2,0xe88f70,0xf1c2a6,0xd8c0dc],[0xf4f1ea,0xf6f4ee,0xefece4],[0xe4d2a8,0xd8bd8a,0xe9dfc8,0xcfae84,0xdcb79a]],
  shut:[[0x2f5a42,0x3a6a52,0x5a3f28,0x34586a,0x6d7f5a],[0x4a3524,0x5a4028],[0x2f6a7a,0x3f7a58,0xf0ece0,0x2c5a8a,0x8a3a30],[0x2a66b0,0x2f74bc,0x245a9c],[0x55704a,0x5a3f28,0x3a5a66]],roof:[0xb8694a,0xa85c40,0xc27a58,0xb0684c]};
const dmPick=(r,a)=>a[Math.floor(r()*a.length)];

/* ---- the kit. Local axes: x to the right as you look at the front, +z out of it, y up ---- */
const DMK={
  q(b,A,B,C,D,col,k,sd,uv,fb){b.quad(A,B,C,D,col,(uv||[[0,0],[1,0],[1,1],[0,1]]).map(t=>[t[0],t[1],k,sd]),fb||[1,1]);},
  box(b,x0,y0,z0,x1,y1,z1,col,k,sd,bottom){const Q=(A,B,C,D,w,h,u0,v0)=>b.quad(A,B,C,D,col,[[u0,v0,k||0,sd||0],[u0+w,v0,k||0,sd||0],[u0+w,v0+h,k||0,sd||0],[u0,v0+h,k||0,sd||0]],[w,h]),W=x1-x0,H=y1-y0,D=z1-z0;
    Q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],W,H,x0,y0);Q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],W,H,x0,y0);Q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],D,H,z0,y0);Q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],D,H,z0,y0);Q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],W,D,x0,z0);if(bottom)Q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],W,D,x0,z0);},
  /* a wall from A to B (as you look at it, left to right), y0 to y1, with openings [{x,y,w,h,d,...}] cut into it, d deep. k,sd: how it's painted. on(o,at) dresses each one */
  face(b,A,B,y0,y1,col,k,sd,ops,on,rev){const W=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/W,uz=(B[1]-A[1])/W,nx=-uz,nz=ux,at=(u,y,o)=>[A[0]+ux*u+nx*(o||0),y,A[1]+uz*u+nz*(o||0)],Q=(u0,u1,v0,v1)=>{if(u1-u0>.004&&v1-v0>.004)b.quad(at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1),col,[[u0,v0,k,sd],[u1,v0,k,sd],[u1,v1,k,sd],[u0,v1,k,sd]],[W,y1]);};
    if(!ops||!ops.length){Q(0,W,y0,y1);return at;}
    /* cut into bands by the tops and bottoms of the openings, each band into the bits between them */
    const Y=[...new Set([y0,y1,...ops.flatMap(o=>[o.y,o.y+o.h])])].filter(y=>y>=y0&&y<=y1).sort((p,q)=>p-q);
    for(let i=1;i<Y.length;i++){const m=(Y[i-1]+Y[i])/2;let u=0;for(const o of ops.filter(o=>o.y<m&&o.y+o.h>m).sort((p,q)=>p.x-q.x)){Q(u,o.x-o.w/2,Y[i-1],Y[i]);u=o.x+o.w/2;}Q(u,W,Y[i-1],Y[i]);}
    for(const o of ops){const d=o.d||.22,l=o.x-o.w/2,r=o.x+o.w/2,t=o.y+o.h,R=rev||col,k2=k===2||k===8?1:k,S=(P1,P2,P3,P4,w,h)=>b.quad(P1,P2,P3,P4,R,[[0,o.y,k2,sd],[w,o.y,k2,sd],[w,o.y+h,k2,sd],[0,o.y+h,k2,sd]],[w,h]);
      if(o.arch){   /* a round head: the corners are filled in over the curve */
        const n=8,rad=o.w/2,ys=t-rad;for(let i=0;i<n;i++){const a0=Math.PI*(1-i/n),a1=Math.PI*(1-(i+1)/n),p0=[o.x+Math.cos(a0)*rad,ys+Math.sin(a0)*rad],p1=[o.x+Math.cos(a1)*rad,ys+Math.sin(a1)*rad];b.quad(at(p0[0],p0[1]),at(p1[0],p1[1]),at(p1[0],t+.002),at(p0[0],t+.002),col,[[p0[0],p0[1],k,sd],[p1[0],p1[1],k,sd],[p1[0],t,k,sd],[p0[0],t,k,sd]],[W,y1]);b.quad(at(p1[0],p1[1]),at(p0[0],p0[1]),at(p0[0],p0[1],-d),at(p1[0],p1[1],-d),R,[[0,0,k2,sd],[.3,0,k2,sd],[.3,d,k2,sd],[0,d,k2,sd]],[1,1]);}
        S(at(l,o.y),at(l,o.y,-d),at(l,ys,-d),at(l,ys),d,ys-o.y);S(at(r,o.y,-d),at(r,o.y),at(r,ys),at(r,ys,-d),d,ys-o.y);}
      else{S(at(l,o.y),at(l,o.y,-d),at(l,t,-d),at(l,t),d,o.h);S(at(r,o.y,-d),at(r,o.y),at(r,t),at(r,t,-d),d,o.h);S(at(r,t),at(l,t),at(l,t,-d),at(r,t,-d),o.w,d);}
      S(at(l,o.y),at(r,o.y),at(r,o.y,-d),at(l,o.y,-d),o.w,d);if(on)on(o,at,d);}
    return at;},
  /* a box standing on a wall: at() from face, u0..u1 along it, o0..o1 out from it */
  slab(b,at,u0,u1,y0,y1,o0,o1,col,k,sd){const C=[[u0,o0],[u1,o0],[u1,o1],[u0,o1]].map(([u,o])=>[at(u,y0,o),at(u,y1,o)]),Q=(p,q,r,s,w,h)=>b.quad(p,q,r,s,col,[[0,0,k||0,sd||0],[w,0,k||0,sd||0],[w,h,k||0,sd||0],[0,h,k||0,sd||0]],[w,h]);
    Q(C[3][0],C[2][0],C[2][1],C[3][1],u1-u0,y1-y0);Q(C[2][0],C[1][0],C[1][1],C[2][1],o1-o0,y1-y0);Q(C[0][0],C[3][0],C[3][1],C[0][1],o1-o0,y1-y0);Q(C[3][1],C[2][1],C[1][1],C[0][1],u1-u0,o1-o0);Q(C[0][0],C[1][0],C[2][0],C[3][0],u1-u0,o1-o0);},
  /* two leaves of louvred shutter, folded back against the wall, or half closed */
  shutters(b,at,o,col,sd,open){const w=o.w/2-.01,h=o.h-.02,y=o.y+.01;for(const s of[-1,1]){const e=o.x+s*o.w/2,A=open===undefined?1:open;if(A>.95){const u0=s<0?e-w-.02:e+.02,u1=u0+w;b.quad(at(u0,y,.055),at(u1,y,.055),at(u1,y+h,.055),at(u0,y+h,.055),col,[[0,0,5,sd],[w,0,5,sd],[w,h,5,sd],[0,h,5,sd]],[w,h]);for(const u of[u0,u1])b.quad(...(u===u0?[at(u,y,0),at(u,y,.055),at(u,y+h,.055),at(u,y+h,0)]:[at(u,y,.055),at(u,y,0),at(u,y+h,0),at(u,y+h,.055)]),col);b.quad(at(u0,y+h,.055),at(u1,y+h,.055),at(u1,y+h,0),at(u0,y+h,0),col);}
      else{const c=Math.cos(A*1.5),q=Math.sin(A*1.5),u1=e-s*w*c,z1=w*q+.01,F=[[0,0,5,sd],[w,0,5,sd],[w,h,5,sd],[0,h,5,sd]],P1=at(e,y,.01),P2=at(u1,y,z1),P3=at(u1,y+h,z1),P4=at(e,y+h,.01);b.quad(P1,P2,P3,P4,col,F,[w,h]);b.quad(P2,P1,P4,P3,col,F,[w,h]);}}},
  /* a window: pane, frame, sill, shutters */
  window(b,at,o,d,c,sd,r,W){const fr=c.fr||0xe9e4d8,l=o.x-o.w/2,R=o.x+o.w/2,t=o.y+o.h;b.quad(at(l,o.y,-d),at(R,o.y,-d),at(R,t,-d),at(l,t,-d),0x9aa0a4,[[0,0,4,sd],[1,0,4,sd],[1,1,4,sd],[0,1,4,sd]],[1,1]);
    const F=(u0,u1,y0,y1)=>b.quad(at(u0,y0,-d+.035),at(u1,y0,-d+.035),at(u1,y1,-d+.035),at(u0,y1,-d+.035),fr);F(l,l+.06,o.y,t);F(R-.06,R,o.y,t);F(l,R,t-.06,t);F(l,R,o.y,o.y+.06);F(o.x-.03,o.x+.03,o.y,t);if(o.h>1.2)F(l,R,o.y+o.h*.62,o.y+o.h*.62+.04);
    if(!o.door)DMK.slab(b,at,l-.09,R+.09,o.y-.09,o.y,-.05,.13,c.trim);if(c.sur){for(const[u0,u1,y0,y1]of[[l-.13,l,o.y,t],[R,R+.13,o.y,t],[l-.17,R+.17,t,t+.16]])DMK.slab(b,at,u0,u1,y0,y1,0,.045,c.trim);}
    if(c.shut!==undefined)DMK.shutters(b,at,o,c.shut,sd,r()<.68?1:r()<.6?.25+r()*.5:.04);},
  /* a balcony: a slab on brackets and an iron rail */
  balcony(b,at,x,y,w,c,r){const D=.85;DMK.slab(b,at,x-w/2,x+w/2,y-.14,y,0,D,c.trim);for(const u of[x-w/2+.22,x+w/2-.22])DMK.slab(b,at,u-.07,u+.07,y-.42,y-.14,0,.45,c.trim);const I=0x26282c,rail=(u0,o0,u1,o1)=>{const A=at(u0,y+.96,o0),B=at(u1,y+.96,o1);b.tube(A,B,.024,.024,4,I);const L=Math.hypot(B[0]-A[0],B[2]-A[2]),n=Math.max(2,Math.round(L/.23));for(let i=0;i<=n;i++){const t=i/n,p=at(lerp(u0,u1,t),y,lerp(o0,o1,t));b.tube([p[0],y,p[2]],[p[0],y+.96,p[2]],.011,.011,3,I);}};
    rail(x-w/2+.04,.02,x-w/2+.04,D-.05);rail(x-w/2+.04,D-.05,x+w/2-.04,D-.05);rail(x+w/2-.04,D-.05,x+w/2-.04,.02);},
  /* a flower pot with something in it, and boxes of geraniums */
  pot(b,x,y,z,s,r,f){b.tube([x,y,z],[x,y+.36*s,z],.13*s,.19*s,8,0xb8653f);if(f){f.clump(x,y+.62*s,z,.32*s,.34*s,.32*s,0x5f7f3c,0,r,y,y+s);if(r()<.7)for(let i=0;i<4;i++){const a=i*1.7+r();f.clump(x+Math.cos(a)*.2*s,y+.72*s+r()*.2,z+Math.sin(a)*.2*s,.10*s,.08*s,.10*s,dmPick(r,[0xd8304a,0xe86a9a,0xf0e8e0]),0,r,y-1,y+s);}}},
  flowers(b,at,x,y,w,r,f){DMK.slab(b,at,x-w/2,x+w/2,y,y+.17,.02,.22,0xa85a38);const n=Math.max(2,Math.round(w/.42));for(let i=0;i<n;i++){const p=at(x-w/2+(i+.5)*w/n,y+.27,.14);f.clump(p[0],p[1],p[2],.26,.14,.14,0x587a38,0,r,y,y+.5);const q=at(x-w/2+(i+.3+r()*.4)*w/n,y+.36,.17);f.clump(q[0],q[1],q[2],.12,.085,.10,i%3?0xd42c40:0xf07a9a,0,r,y-1,y+.5);}},
  /* a tiled roof, the ridge along x: eaves and gables included. hi: round tile ends along the eaves and a ridge */
  roof(b,x0,x1,z0,z1,y,rise,col,wall,wk,sd,hi,over){const o=over===undefined?.42:over,zm=(z0+z1)/2,hd=(z1-z0)/2,dy=rise*o/hd,sl=Math.hypot(hd+o,rise+dy),e=hi?.12:.02,X0=x0-e,X1=x1+e,L=X1-X0,T=.13,f=[[0,0,3,sd],[L,0,3,sd],[L,sl,3,sd],[0,sl,3,sd]];
    for(const s of[1,-1]){const zE=s>0?z1+o:z0-o,q=(A,B,C,D,c,F,G)=>s>0?b.quad(A,B,C,D,c,F,G):b.quad(B,A,D,C,c,F&&[F[1],F[0],F[3],F[2]],G);q([X0,y-dy+T,zE],[X1,y-dy+T,zE],[X1,y+rise+T,zm],[X0,y+rise+T,zm],col,f,[L,sl]);if(hi){/* boarded underneath, right up to the ridge */q([X1,y-dy,zE],[X0,y-dy,zE],[X0,y+rise,zm],[X1,y+rise,zm],0x8a6a4a);q([X0,y-dy,zE],[X1,y-dy,zE],[X1,y-dy+T,zE],[X0,y-dy+T,zE],0x9a5a40);
        const n=Math.round(L/.25);for(let i=0;i<n;i++){const x=X0+(i+.5)*L/n,r=.105,Y=y-dy+T-.01,Z=zE+s*.05;b.tri(s>0?[x-r,Y-.02,Z]:[x+r,Y-.02,Z],s>0?[x+r,Y-.02,Z]:[x-r,Y-.02,Z],[x,Y+.12,Z],0x7a4430);q([x-r,Y-.02,Z],[x,Y+.12,Z],[x,Y+.12+.10,Z-s*.35],[x-r,Y+.10,Z-s*.35],0xb56a4c);q([x,Y+.12,Z],[x+r,Y-.02,Z],[x+r,Y+.10,Z-s*.35],[x,Y+.12+.10,Z-s*.35],0xc27a58);}}}
    if(hi){b.tube([X0-.02,y+rise+T,zm],[X1+.02,y+rise+T,zm],.13,.13,6,0xb56a4c);for(const[x,s]of[[X0,-1],[X1,1]])for(const e_ of[1,-1]){const zE=e_>0?z1+o:z0-o,A=[x,y-dy,zE],B=[x,y-dy+T+.04,zE],C=[x,y+rise+T+.04,zm],D=[x,y+rise,zm];s*e_<0?b.quad(A,B,C,D,0x9a5a40):b.quad(B,A,D,C,0x9a5a40);}}
    const G=(x,s)=>{const F=[[0,y,wk,sd],[z1-z0,y,wk,sd],[hd,y+rise,wk,sd]];s>0?b.tri([x,y,z1],[x,y,z0],[x,y+rise,zm],wall,F,[1,99]):b.tri([x,y,z0],[x,y,z1],[x,y+rise,zm],wall,F,[1,99]);};G(x1,1);G(x0,-1);},
  /* four slopes to a point or a short ridge */
  hip(b,x0,x1,z0,z1,y,rise,col,sd,over){const o=over===undefined?.4:over;x0-=o;x1+=o;z0-=o;z1+=o;const m=Math.min(x1-x0,z1-z0)/2,zx=(z0+z1)/2,xx=(x0+x1)/2,A=x1-x0>z1-z0?[x0+m,zx]:[xx,z0+m],B=x1-x0>z1-z0?[x1-m,zx]:[xx,z1-m],P0=[x0,y,z0],P1=[x1,y,z0],P2=[x1,y,z1],P3=[x0,y,z1],a=[A[0],y+rise,A[1]],c=[B[0],y+rise,B[1]],sl=Math.hypot(m,rise),Q=(p,q,r,s,L)=>b.quad(p,q,r,s,col,[[0,0,3,sd],[L,0,3,sd],[L-m,sl,3,sd],[m,sl,3,sd]],[L,sl]),T=(p,q,r,L)=>b.tri(p,q,r,col,[[0,0,3,sd],[L,0,3,sd],[L/2,sl,3,sd]],[L,sl]);
    if(x1-x0>z1-z0){Q(P3,P2,c,a,x1-x0);Q(P1,P0,a,c,x1-x0);T(P0,P3,a,z1-z0);T(P2,P1,c,z1-z0);}else{Q(P2,P1,a,c,z1-z0);Q(P0,P3,c,a,z1-z0);T(P3,P2,c,x1-x0);T(P1,P0,a,x1-x0);}b.quad(P0,P1,P2,P3,0x7a5a42);},
  dome(b,x,y,z,r,col,k,n,sq){n=n||18;const m=Math.ceil(n/3);for(let j=0;j<m;j++){const a0=j/m*Math.PI/2,a1=(j+1)/m*Math.PI/2;for(let i=0;i<n;i++){const t0=i/n*Math.PI*2,t1=(i+1)/n*Math.PI*2,P=(a,t)=>[x+Math.cos(a)*Math.cos(t)*r,y+Math.sin(a)*r*(sq||1),z-Math.cos(a)*Math.sin(t)*r],L=r*6.283/n,f=(u,v)=>[(i+u)*L,(j+v)*r*1.57/m,k||0,.3];j===m-1?b.tri(P(a0,t0),P(a0,t1),P(a1,t0),col,[f(0,0),f(1,0),f(.5,1)],[9,9]):b.quad(P(a0,t0),P(a0,t1),P(a1,t1),P(a1,t0),col,[f(0,0),f(1,0),f(1,1),f(0,1)],[9,9]);}}},
  /* striped cloth on two arms over a shop */
  awning(b,at,x0,x1,y,out,col){const n=Math.max(4,Math.round((x1-x0)/.32)),W=0xf0e9da;for(let i=0;i<n;i++){const u0=lerp(x0,x1,i/n),u1=lerp(x0,x1,(i+1)/n),c=i%2?W:col;b.quad(at(u0,y-.55,out),at(u1,y-.55,out),at(u1,y,.03),at(u0,y,.03),c);b.quad(at(u1,y-.57,out),at(u0,y-.57,out),at(u0,y-.02,.03),at(u1,y-.02,.03),0x8a8070);b.quad(at(u0,y-.78,out),at(u1,y-.78,out),at(u1,y-.55,out),at(u0,y-.55,out),c);b.quad(at(u1,y-.78,out-.01),at(u0,y-.78,out-.01),at(u0,y-.55,out-.01),at(u1,y-.55,out-.01),0x9a9080);}for(const u of[x0,x1])b.tube(at(u,y-.7,.02),at(u,y-.56,out),.018,.018,4,0x33343a);},
  /* a wrought iron lantern on a bracket, lit after dark */
  lantern(b,at,x,y){const a=at(x,y,.02),c=at(x,y+.12,.62);b.tube(a,c,.022,.018,4,0x202226);b.tube(at(x,y-.3,.02),at(x,y+.05,.4),.015,.015,4,0x202226);const p=at(x,y-.12,.62);b.tube([p[0],p[1]-.02,p[2]],[p[0],p[1]+.26,p[2]],.07,.11,6,0xffd9a0);b.tube([p[0],p[1]+.26,p[2]],[p[0],p[1]+.38,p[2]],.14,.02,6,0x202226);},
  washing(b,at,x0,x1,y,o,r){b.tube(at(x0,y,o),at(x1,y,o),.008,.008,3,0xd8d4c8);let x=x0+.12;while(x<x1-.5){const w=.32+r()*.5,h=.45+r()*.55,c=dmPick(r,[0xf3f0e8,0xf3f0e8,0xe8d9b0,0x9cc0d8,0xd87a6a,0xe8e4f0,0x88a878]);if(x+w>x1)break;const A=at(x,y-h,o+.05*r()),B=at(x+w,y-h,o+.05*r()),C=at(x+w,y,o),D=at(x,y,o);b.quad(A,B,C,D,c);b.quad(B,A,D,C,c);x+=w+.08+r()*.15;}},
  /* bougainvillea climbing a wall and spilling over */
  climber(f,at,x,y0,y1,r,col){const n=Math.round((y1-y0)*1.7);let u=x;for(let i=0;i<n;i++){const t=i/n;u=clamp(u+(r()-.5)*.5,x-.45,x+.45);const q0=.14+r()*.12,s=.34+.30*Math.sin(t*3.1)+r()*.15,h=lerp(y0,y1,t),p=at(u,h,Math.max(q0,s*.62-.16)),a0=at(0,h,0),a1=at(0,h,1),nx=Math.abs(a1[0]-a0[0]),nz=Math.abs(a1[2]-a0[2]);f.clump(p[0],p[1],p[2],s*Math.hypot(nz,.52*nx),s*.85,s*Math.hypot(nx,.52*nz),r()<.35?0x567a38:col,0,r,p[1]-.8,p[1]+.9);}}
};
/* the ground floor lanterns and lit openings need a glow of their own: style 9 for anything drawn through box() or quad() */

/* ---- one house ---- */
function dmHouse(b,f,B,hi){const r=mulberry(Math.floor(B.seed*1e9)),w=B.w/2,d=B.d/2,H=B.h,st=B.st,wc=new THREE.Color(dmPick(r,DMCOL.wall[st])).multiplyScalar(.93+r()*.12),shut=dmPick(r,DMCOL.shut[st]),sd=B.seed,rf=dmPick(r,DMCOL.roof),wk=st===1?(r()<.72?6:1):1,lk=wk===6?8:2,trim=st===3?0xf2efe8:st===1?0xcdbf9e:r()<.6?0xe6dcc6:0xcfc2a4,c={shut,trim,sur:st!==3&&st!==1&&r()<.6,fr:st===3?shut:r()<.5?0xeae5d9:0x5a4634};
  const flat=st===3?r()<.86:st===2?r()<.34:r()<.05,rise=B.d*(.17+r()*.05);
  if(!hi){DMK.face(b,[-w,d],[w,d],0,H,wc,lk,sd);DMK.face(b,[w,-d],[-w,-d],-B.fd,H,wc,lk,sd);for(const s of[1,-1])DMK.face(b,s>0?[w,d]:[-w,-d],s>0?[w,-d]:[-w,d],-B.fd,H,wc,wk,sd);b.quad([-w,-B.fd,d],[w,-B.fd,d],[w,0,d],[-w,0,d],wc,[[0,-B.fd,wk,sd],[B.w,-B.fd,wk,sd],[B.w,0,wk,sd],[0,0,wk,sd]],[B.w,H]);
    if(flat){b.quad([-w,H-.5,d],[w,H-.5,d],[w,H-.5,-d],[-w,H-.5,-d],st===3?0xece9e0:0xb89a78);if(st===3&&sd>.80)DMK.dome(b,0,H-.5,0,Math.min(w,d)*.62,sd>.9?0x2f6cb4:0xf4f1ea,0,10);}else DMK.roof(b,-w,w,-d,d,H,rise,rf,wc,wk,sd,false);return;}
  /* the front, bay by bay */
  const n=Math.max(2,Math.floor(B.w/2.6+.5)),bw=B.w/n,ops=[],kind=[],shop=st!==3&&!B.villa&&(st===0?r()<.6:r()<.22),door=Math.floor(r()*n),bal=r()<.55?Math.floor(r()*n):-1;
  for(let i=0;i<n;i++){const x=(i+.5)*bw;if(i===door)ops.push({x,y:0,w:1.06,h:2.42,d:.32,door:1,arch:st===1||r()<.35,k:'door'});else if(shop)ops.push({x,y:0,w:Math.min(bw-.5,2.1),h:2.6,d:.5,arch:st===1||st===4&&r()<.5,k:'shop'});else ops.push({x,y:st===3?1.05:1.15,w:.82,h:1.15,d:.24,k:'win'});}
  for(let l=1;l<B.fl;l++)for(let i=0;i<n;i++){const y=3.5+(l-1)*3.05,b_=i===bal&&l<4;ops.push(b_?{x:(i+.5)*bw,y:y+.05,w:1.0,h:2.25,d:.24,door:1,k:'french'}:{x:(i+.5)*bw,y:y+.95,w:l===B.fl-1&&B.fl>2?.86:.92,h:l===B.fl-1&&B.fl>2?1.15:1.46,d:.24,k:'win'});}
  const dress=(o,at,D)=>{const s2=(sd*7.13+o.x*.37+o.y*.71)%1;
    if(o.k==='door'){const l=o.x-o.w/2,R=o.x+o.w/2,t=o.y+o.h,dc=st===3?shut:dmPick(r,[0x5a3c26,0x3f5a48,0x6a4630,0x2f4a5c,0x7a3a2c]);b.quad(at(l,o.y,-D),at(R,o.y,-D),at(R,t,-D),at(l,t,-D),dc);for(const[y0,y1]of[[.25,1.0],[1.15,1.9]])for(const[u0,u1]of[[l+.1,o.x-.05],[o.x+.05,R-.1]])DMK.slab(b,at,u0,u1,o.y+y0,o.y+y1,-D,-D+.035,dc);const h=at(o.x+.08,o.y+1.05,-D+.06);b.cbox(h[0],h[1],h[2],.05,.05,.05,0xc8a24a);
      DMK.slab(b,at,l-.2,R+.2,-B.fd,.02,0,.34,trim);if(c.sur||st===1)for(const[u0,u1,y0,y1]of[[l-.17,l,0,t],[R,R+.17,0,t],[l-.22,R+.22,t,t+.2]])DMK.slab(b,at,u0,u1,y0,y1,0,.06,trim);if(r()<.6)DMK.lantern(b,at,R+.45,2.25);if(r()<.55)for(const u of r()<.4?[l-.42,R+.42]:[l-.42]){const p=at(u,0,.32);DMK.pot(b,p[0],0,p[2],1+r()*.5,r,f);}}
    else if(o.k==='shop'){const l=o.x-o.w/2,R=o.x+o.w/2,t=o.y+o.h;b.quad(at(l,o.y,-D),at(R,o.y,-D),at(R,t,-D),at(l,t,-D),0xffffff,[[0,0,10,s2],[o.w,0,10,s2],[o.w,o.h,10,s2],[0,o.h,10,s2]],[1,1]);DMK.slab(b,at,l,R,o.y,o.y+.45,-D+.05,-.12,shut);
      for(const u of[l,o.x-.03,R-.06])DMK.slab(b,at,u,u+.06,o.y+.45,t-(o.arch?.3:0),-D+.3,-.16,shut);if(!o.arch&&r()<.75)DMK.awning(b,at,l-.12,R+.12,t+.42,1.35,dmPick(r,[0x2f6a58,0xb8442f,0x2f5f94,0xd09030,0x8a3a50]));if(r()<.5){const p=at(l+.35,0,.5);DMK.box(b,p[0]-.32,0,p[2]-.22,p[0]+.32,.42,p[2]+.22,0xb08850);for(let i=0;i<4;i++)f.clump(p[0]-.23+(i%4)*.155,.47,p[2],.10,.09,.15,dmPick(r,[0xb8702c,0xa89a38,0xa03a2c,0x5a803a]),0,r,0,.6);}}
    else{DMK.window(b,at,o,D,c,s2,r);if(o.k==='french')DMK.balcony(b,at,o.x,o.y-.05,1.9,c,r);if(o.k==='french'?r()<.6:o.y>3&&r()<.22)DMK.flowers(b,at,o.x,o.k==='french'?o.y+.62:o.y-.05,o.k==='french'?1.5:o.w,r,f);}};
  const F=DMK.face(b,[-w,d],[w,d],0,H,wc,wk,sd,ops,dress);b.quad([-w,-B.fd,d],[w,-B.fd,d],[w,0,d],[-w,0,d],wc,[[0,-B.fd,wk,sd],[B.w,-B.fd,wk,sd],[B.w,0,wk,sd],[0,0,wk,sd]],[B.w,H]);
  /* the sides: windows only where there's a gap, plain where the next house is */
  for(const s of[1,-1]){const A=s>0?[w,d]:[-w,-d],E=s>0?[w,-d]:[-w,d],o=[];if(B.end||B.villa||B.gapS)for(let l=0;l<B.fl;l++)for(const x of[.3,.7])if(r()<.62)o.push({x:x*B.d,y:(l?3.5+(l-1)*3.05+.95:1.15),w:.86,h:l?1.4:1.1,d:.2,k:'win'});DMK.face(b,A,E,-B.fd,H,wc,wk,sd,o,dress);}
  /* the back. Down a hillside it's what you see from the road below, so it's a proper wall too */
  {const o=[],lo=B.fd>3.4?-Math.floor((B.fd-.8)/3.05):0;for(let l=lo;l<B.fl;l++)for(let i=0;i<n;i++)if(r()<.78)o.push({x:(i+.5)*bw,y:l>0?3.5+(l-1)*3.05+.95:l*3.05+1.1,w:.9,h:1.35,d:.22,k:'win'});DMK.face(b,[w,-d],[-w,-d],-B.fd,H,wc,wk,sd,o,dress);}
  if(st!==3&&st!==1&&r()<.7)DMK.slab(b,F,.0,B.w,-.2,.62+r()*.3,0,.05,r()<.5?0xa89a80:new THREE.Color(wc).multiplyScalar(.72));
  if(flat){const T=.24,h=.55,pc=st===3?0xf4f1ea:trim;for(const[x0,x1,z0,z1]of[[-w,w,d-T,d],[-w,w,-d,-d+T],[-w,-w+T,-d,d],[w-T,w,-d,d]])DMK.box(b,x0,H-.02,z0,x1,H+h,z1,wc,1,sd);for(const[x0,x1,z0,z1]of[[-w-.04,w+.04,d-T-.04,d+.05],[-w-.04,w+.04,-d-.05,-d+T+.04]])DMK.box(b,x0,H+h,z0,x1,H+h+.07,z1,pc);b.quad([-w,H+.02,d],[w,H+.02,d],[w,H+.02,-d],[-w,H+.02,-d],st===3?0xe6e2d6:0xb07a58,[[0,0,7,sd],[B.w,0,7,sd],[B.w,B.d,7,sd],[0,B.d,7,sd]],[1,1]);
    if(st===3&&sd>.80){const R=Math.min(w,d)*.62;b.tube([0,H,0],[0,H+.9,0],R+.06,R+.06,20,0xf4f1ea);DMK.dome(b,0,H+.9,0,R,sd>.9?0x2f6cb4:0xf6f3ec,0,20);b.tube([0,H+.9+R,0],[0,H+1.5+R,0],.05,.03,5,0xf4f1ea);}
    else if(r()<.5){   /* a pergola and a couple of chairs up there */
      const x0=-w+.6,x1=x0+2.6,z0=-d+.6,z1=z0+2.6;for(const[x,z]of[[x0,z0],[x1,z0],[x0,z1],[x1,z1]])b.box(x-.05,H,z-.05,x+.05,H+2.2,z+.05,0xe8e0cc);for(let i=0;i<6;i++){const z=lerp(z0,z1,i/5);b.box(x0-.2,H+2.2,z-.04,x1+.2,H+2.3,z+.04,0x9a7a52);}for(let i=0;i<7;i++)f.clump(lerp(x0,x1,r()),H+2.4,lerp(z0,z1,r()),.55,.22,.55,i%2?0x5c7f38:0xc83a86,0,r,H+2,H+2.7);}}
  else{DMK.roof(b,-w,w,-d,d,H,rise,rf,wc,wk,sd,true);const x=(r()<.5?-1:1)*(w-.8),z=-d*.35,y=H+rise*(1-Math.abs(z)/d)-.2;DMK.box(b,x-.3,y,z-.3,x+.3,y+1.15,z+.3,wc,1,sd);DMK.box(b,x-.38,y+1.15,z-.38,x+.38,y+1.22,z+.38,trim);for(const s of[-1,1])b.quad(...(s>0?[[x-.4,y+1.38,z+.4],[x+.4,y+1.38,z+.4],[x+.4,y+1.62,z],[x-.4,y+1.62,z]]:[[x+.4,y+1.38,z-.4],[x-.4,y+1.38,z-.4],[x-.4,y+1.62,z],[x+.4,y+1.62,z]]),rf);for(const[a,c_]of[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]])b.box(x+a-.05,y+1.22,z+c_-.05,x+a+.05,y+1.42,z+c_+.05,rf);
    DMK.slab(b,F,0,B.w,H-.16,H,0,.12,trim);}
  /* gutters, washing and things that climb */
  if(!flat&&r()<.6){const x=r()<.5?.12:B.w-.12,p=F(x,.1,.07),q=F(x,H-.1,.07);b.tube(p,q,.045,.045,5,0x8a6a50);}
  if(B.fl>1&&st!==3&&r()<(B.rd==='paved'?.34:.12))DMK.washing(b,F,B.w*.2,B.w*.8,3.5+(B.fl>2?3.05:0)+.72,.42,r);
  if(r()<(st===3?.30:.16)){const x=r()<.5?.25:B.w-.25;DMK.climber(f,F,x,.1,Math.min(H-.3,2.6+r()*3),r,dmPick(r,[0xc8307e,0xd8448c,0xb82a9a,0xe06a3a]));}
  /* a house on its own has a garden wall, a gate and a tree or two */
  if(B.villa){const z=d+3.4,h=1.15;for(const[x0,x1]of[[-w-2.4,-1.1],[1.1,w+2.4]]){DMK.box(b,x0,-B.fd,z-.14,x1,h,z+.14,wc,1,sd);DMK.box(b,x0-.05,h,z-.2,x1+.05,h+.09,z+.2,trim);for(let i=0;i<4;i++)if(r()<.5)f.clump(lerp(x0,x1,(i+.5)/4),h+.25,z,.7,.42,.4,r()<.4?0xc8307e:0x5c7a3c,0,r,h-.5,h+.8);}for(const x of[-1.1,1.1]){DMK.box(b,x-.22,-B.fd,z-.22,x+.22,1.6,z+.22,trim);DMK.dome(b,x,1.6,z,.18,trim,0,8);}b.quad([-1,-.02,z],[1,-.02,z],[1,-.02,d],[-1,-.02,d],0xc8b894,[[0,0,7,sd],[2,0,7,sd],[2,3,7,sd],[0,3,7,sd]],[1,1]);for(const x of[-w*.7,w*.7])DMK.pot(b,x,0,d+.5,1.7,r,f);}
}

/* ---- the squares of town ---- */
const DMCELL=new Map(),DMC_S=90;let dmCellT=0,dmJob=null;
class DmLeaf extends Plant{}      /* leaves go in a mesh of their own, painted like the trees */
const dmHomes=B=>!B.k;
function dmCellMake(c,hi){const b=new GB(true),f=new DmLeaf();c.L.forEach(B=>{b.at(B.x-c.x,B.y,B.z-c.z,B.rot);f.m=b.m;dmHouse(b,f,B,hi);});return dmCellMesh(c,b,f,hi);}
function dmCellMesh(c,b,f,hi){const g=new THREE.Group();g.position.set(c.x,0,c.z);const m=new THREE.Mesh(b.build(),dmMat);m.castShadow=GFX.q>=2&&hi;m.receiveShadow=true;g.add(m);if(f.k){f.mark(0);const q=new THREE.Mesh(f.build(),floraMat);q.castShadow=GFX.q>=2;g.add(q);}g.updateMatrixWorld(true);g.traverse(o=>{o.matrixAutoUpdate=false;});scene.add(g);return g;}
dmLater(function*(){for(const B of DMBLD){if(!dmHomes(B))continue;const k=Math.floor(B.x/DMC_S)+','+Math.floor(B.z/DMC_S);let c=DMCELL.get(k);if(!c)DMCELL.set(k,c={x:(Math.floor(B.x/DMC_S)+.5)*DMC_S,z:(Math.floor(B.z/DMC_S)+.5)*DMC_S,L:[],lo:null,hi:null});c.L.push(B);}
  for(const c of DMCELL.values()){c.lo=dmCellMake(c,false);yield;}});
function dmCells(x,z,ms){const t0=performance.now();let want=null,wd=1e9;for(const c of DMCELL.values()){const d=Math.max(0,Math.hypot(c.x-x,c.z-z)-DMC_S*.5);if(!c.hi&&c!==(dmJob&&dmJob.c)&&d<DM_HI&&d<wd){wd=d;want=c;}
    if(c.hi&&d>DM_OFF){scene.remove(c.hi);c.hi.traverse(o=>o.geometry&&o.geometry.dispose());c.hi=null;if(c.lo)c.lo.visible=true;}else if(c.lo&&!c.hi)c.lo.visible=d<8200;}
  /* one square at a time, a house or two a frame */
  if(dmJob&&Math.hypot(dmJob.c.x-x,dmJob.c.z-z)>DM_OFF+90)dmJob=null;
  if(!dmJob&&want)dmJob={c:want,i:0,b:new GB(true),f:new DmLeaf()};
  while(dmJob){const{c,b,f}=dmJob;if(dmJob.i>=c.L.length){c.hi=dmCellMesh(c,b,f,true);if(c.lo)c.lo.visible=false;dmJob=null;break;}const B=c.L[dmJob.i++];b.at(B.x-c.x,B.y,B.z-c.z,B.rot);f.m=b.m;dmHouse(b,f,B,true);if(performance.now()-t0>ms)break;}
  return!!dmJob||!!want;}
/* everything in reach, now: for tests, and behind the cover when you're set down here */
function dmNearAll(x,z){for(let i=0;i<400&&dmCells(x,z,1e4);i++);}
const DMTICKS=[];      /* other scripts' own ticks: fn(dt,live) */
function dmTick(dt,live){const x=bodyX(),z=bodyZ();if(landDist(LANDS.dalmalio,x,z)<9000)dmCells(x,z,LWT.on?25:2.2);for(const f of DMTICKS)f(dt,live);}

/* ---- things there's one of ---- */
function dmStatic(b,x,z,y,rot,far,mat){const m=new THREE.Mesh(b.build(),mat||dmMat);m.position.set(x,y,z);m.rotation.y=rot||0;m.updateMatrixWorld();m.matrixAutoUpdate=false;m.castShadow=GFX.q>=2;m.receiveShadow=true;m.geometry.computeBoundingSphere();scene.add(m);DMSTAT.push({m,x,z,far:far||1500});return m;}
const DMSTAT=[];DMTICKS.push(()=>{if((dmCellT=(dmCellT+1)%20))return;const x=bodyX(),z=bodyZ();for(const s of DMSTAT)s.m.visible=Math.hypot(s.x-x,s.z-z)<s.far;});
