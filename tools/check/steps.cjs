// places where the ground's sums jump: a wall of earth that nobody drew, with grass standing on nothing beside it. Looks at groundH a metre apart round every road of Yunhai, 75 m either side.
//   THREE_JS=/path/to/three.min.js node tools/check/steps.cjs [north]      (north: only the Hidden Peaks)
// More than 4 m in one metre is told, worst first. Places where it's meant: the edges of canals and terraces, the lip of a fall, the end of the terrace at Whistling Lane (64088, -33749), and
// under the balcony on Monastery Road (69742, -33756)
console.warn=console.error=()=>{};const N=require('./page.cjs'),err=N.load();if(err.length){console.log('did not load:\n'+err.join('\n'));process.exit(1);}
N.g.emit=s=>console.log(s);N.g.NORTH=process.argv[2]==='north';
N.ev(`(()=>{const W=[],seen=new Set();let n=0;for(const r of YUROADS){if(r.rope)continue;for(let s=5;s<r.len;s+=9){const p=roadAlong(r,s);if(NORTH&&p.z>-36000)continue;for(const e of[-1,1]){let h0=null,w0=false;for(let o=r.half+1;o<75;o+=1){const x=p.x-p.tz*e*o,z=p.z+p.tx*e*o,h=groundH(x,z),q=yuCutAt(x,z)<3||yuTerr(x,z)!==null;n++;if(h0!==null&&!q&&!w0&&Math.abs(h-h0)>4){const k=Math.round(x/12)+','+Math.round(z/12);if(!seen.has(k)){seen.add(k);W.push([+(h-h0).toFixed(1),x|0,z|0,r.name,o]);}}h0=h;w0=q;}}}}
W.sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]));emit(W.length+' steps in '+n+' metres');for(const w of W.slice(0,40))emit('   '+w[0]+' m at '+w[1]+', '+w[2]+' ('+w[3]+', '+w[4]+' m off)');})()`,'steps');process.exit(0);
