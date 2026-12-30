// holes in hillsides: gaps you can see through where a finely drawn square of ground meets a coarser one. Works out the edge of every square
// both ways and sees whether the skirts hanging from them (skirtY, js/am/terrain.js) reach across.
//   THREE_JS=/path/to/three.min.js node tools/check/seams.cjs [country, or all]      (yunhai if nothing's said, about a minute)
// Nothing but 0 is fine. What only a picture shows (missing triangles inside a square) is in tools/check/skyholes.js
console.warn=console.error=()=>{};const N=require('./page.cjs'),err=N.load();if(err.length){console.log('did not load:\n'+err.join('\n'));process.exit(1);}
N.g.emit=s=>console.log(s);N.g.WHICH=process.argv[2]||'yunhai';
N.ev(`(()=>{const old=${process.env.OLD?1:0};
for(const L of LANDX){if(WHICH!=='all'&&L.k!==WHICH)continue;const t0=Date.now(),R=L.fine?[6.25,12.5,25,50]:[12.5,25,50],worst=[];let n=0,holes=0,big=0;
 for(let tj=Math.floor(L.z0/TILE);tj<Math.ceil(L.z1/TILE);tj++)for(let ti=Math.floor(L.x0/TILE);ti<Math.ceil(L.x1/TILE);ti++)for(const ax of[0,1]){const x0=ti*TILE,z0=tj*TILE;if(landX(x0+1,z0+1)!==L)continue;
  const E=R.map(res=>{const m=Math.round(TILE/res)+1,H=new Float32Array(m);for(let k=0;k<m;k++)H[k]=ax?tileH(x0+k*res,z0,res):tileH(x0,z0+k*res,res);const B=new Float32Array(m);for(let k=0;k<m;k++)B[k]=old?H[k]-6:skirtY(H,k,0,1,m,res);return{res,H,B};});
  const at=(A,r,s)=>{const u=s/r,i=Math.min(A.length-2,Math.floor(u));return A[i]+(A[i+1]-A[i])*(u-i);};
  for(let q=1;q<E.length;q++){n++;const a=E[q-1],b=E[q];let w=0,ws=0;for(let s=0;s<=TILE;s+=a.res/2){const ha=at(a.H,a.res,s),hb=at(b.H,b.res,s),g=ha>hb?at(a.B,a.res,s)-hb:at(b.B,b.res,s)-ha;if(g>w){w=g;ws=s;}}
   if(w>.02){holes++;if(w>3)big++;worst.push([+w.toFixed(1),(ax?x0+ws:x0)|0,(ax?z0:z0+ws)|0,a.res+'/'+b.res]);}}}
 worst.sort((a,b)=>b[0]-a[0]);emit(L.k+': '+holes+' of '+n+' seams have a hole in them, '+big+' of more than 3 m ('+((Date.now()-t0)/1000|0)+' s)');for(const w of worst.slice(0,12))emit('   '+w[0]+' m at '+w[1]+', '+w[2]+' where '+w[3]+' m squares meet');}
})()`,'seams');process.exit(0);
