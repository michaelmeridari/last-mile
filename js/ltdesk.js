/* ---------- laptops: the desks they stand on ----------
   Loaded before the buildings, which call these as they're furnished. The laptop itself, using it and its desktop are in js/laptop.js,
   the pages it can look at in js/ltweb.js.
     a table made by HF.table or THF.table, and the desk in a hotel room, leaves a line in b.laps: [x,z,half width,half depth,height,kind,turn]
       kind 0 a table: a laptop can be got out in front of one of its chairs, 1 a round one, 2 a laptop that's always there (x,z is the laptop)
     GB.build hands the list on with the geometry, the way it does seats, and ltScan in laptop.js finds it from there. So a home or a hotel
     in a country to come gets its laptop by itself, as long as its table has a chair at it.
     ltBar(b,g,x,z,rot,n,o)   a long desk with n laptops and chairs, its back at x,z against a wall and facing +z before it's turned
     ltNook(b,x,z,rot,c,cs)   a small writing desk with a stool, for a room without a table */
function ltBar(b,g,x,z,rot,n,o){o=o||{};const W=o.w||1.0,w=n*W/2,D=.60,H=.75,c=o.c||0x3a2a7a,top=o.top||0x9a6a42,co=Math.cos(rot),si=Math.sin(rot),at=(u,v)=>[x+u*co+v*si,z-u*si+v*co],Q=(u0,u1,v0,v1)=>{const A=at(u0,v0),B=at(u1,v1);b.solids.push([Math.min(A[0],B[0]),Math.max(A[0],B[0]),Math.min(A[1],B[1]),Math.max(A[1],B[1])]);};
  b.at(x,0,z,rot);b.st(7);b.box(-w,H-.045,.01,w,H,D,top,true);b.box(-w+.03,H-.13,.05,w-.03,H-.045,.075,c,true);
  /* an end panel at each side, a trestle between places, and a rail for the wires */
  b.st(0);for(const u of[-w+.02,w-.05])b.box(u,0,.03,u+.03,H-.045,D-.05,c);for(let k=1;k<n;k++){const u=-w+k*W;b.tube([u,0,.12],[u,H-.045,.12],.018,.018,8,0x2b2b2e);b.tube([u,0,D-.10],[u,H-.045,D-.10],.018,.018,8,0x2b2b2e);b.tube([u,.10,.12],[u,.10,D-.10],.012,.012,6,0x2b2b2e);}
  b.box(-w+.05,H-.16,.012,w-.05,H-.12,.04,0x22242a,true);
  for(let k=0;k<n;k++){const u=-w+(k+.5)*W;/* a socket on the wall, the lead up to it, and a mat to put your cup on */
    b.st(0);b.box(u+.24,H+.10,.004,u+.36,H+.18,.018,0xeeeae0,true);b.box(u+.27,H+.12,.018,u+.31,H+.16,.05,0x1e2024,true);b.tube([u+.29,H+.13,.045],[u+.26,H+.012,.09],.006,.006,5,0x1e2024);b.tube([u+.26,H+.012,.09],[u+.10,H+.010,.20],.006,.006,5,0x1e2024);
    b.st(3);b.tube([u-.31,H,.36],[u-.31,H+.006,.36],.055,.055,16,o.mat||[0xc4523e,0x3f7686,0xd8a23a,0x4d6b3a][k%4],true);if(k%2===(o.cup||0)){b.st(0);b.tube([u-.31,H+.006,.36],[u-.31,H+.095,.36],.034,.038,12,[0xf0ece2,0x5fa8b8,0xe0b050][k%3]);b.tube([u-.31,H+.085,.36],[u-.31,H+.086,.36],.034,.034,12,0x4a2f1c,true);b.tube([u-.345,H+.075,.36],[u-.37,H+.05,.36],.006,.006,5,0xf0ece2);b.tube([u-.37,H+.05,.36],[u-.345,H+.025,.36],.006,.006,5,0xf0ece2);}
    /* low screens between neighbours, so nobody can see your high score coming */
    if(k){b.st(3);b.box(u-W/2-.012,H,.05,u-W/2+.012,H+.26,D-.12,o.felt||c,true);}}
  b.shade(0,.35,w*2+.6,1.5,.5);b.m=null;Q(-w,w,0,D);
  for(let k=0;k<n;k++){const u=-w+(k+.5)*W,L=at(u,.335),C=at(u+(k%2?.05:-.04),.86);b.chair(C[0],C[1],rot+(k%2?-.16:.12),o.chair||0x6e452b);(b.laps=b.laps||[]).push([L[0],L[1],0,0,H,2,rot]);}
  if(o.sign&&g){const s=at(o.su||0,.012);picMesh(g,boardTex(o.sign,o.bg||'#120c26',o.fg||'#5fe3ff',640,120),o.sw||1.9,(o.sw||1.9)*.1875,s[0],o.sy||1.72,s[1],rot);}}
/* paint: cs [apron, line] */
function ltNook(b,x,z,rot,c,cs){const w=.42,D=.46,H=.74,co=Math.cos(rot),si=Math.sin(rot),at=(u,v)=>[x+u*co+v*si,z-u*si+v*co];b.at(x,0,z,rot);b.st(7);b.box(-w,H-.04,.01,w,H,D,c,true);for(const u of[-w+.04,w-.04])for(const v of[.05,D-.05])b.tube([u,0,v],[u,H-.04,v],.020,.026,7,0x5e452c);b.box(-w+.03,H-.14,.03,w-.03,H-.04,.05,c,true);
  if(cs){b.st(0);b.box(-w+.03,H-.13,D-.045,w-.03,H-.04,D-.03,cs[0],true);for(let i=0;i<6;i++){const u=-w+.08+i*.128;b.tri([u-.05,H-.125,D-.028],[u+.05,H-.125,D-.028],[u,H-.05,D-.028],cs[1]);}}
  b.shade(0,.25,1.3,1.0,.45);b.m=null;{const A=at(-w,0),B=at(w,D);b.solids.push([Math.min(A[0],B[0]),Math.max(A[0],B[0]),Math.min(A[1],B[1]),Math.max(A[1],B[1])]);}
  const C=at(0,.23);(b.laps=b.laps||[]).push([C[0],C[1],Math.abs(co)*w+Math.abs(si)*D/2,Math.abs(co)*D/2+Math.abs(si)*w,H,0,rot]);return at(0,.80);}
