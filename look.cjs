const {chromium}=require('playwright-core'),n=process.argv[2];(async()=>{
const b=await chromium.launch({channel:'chrome',headless:false,args:['--use-angle=d3d11-warp','--ignore-gpu-blocklist','--window-size=1000,700']});
const p=await b.newPage({viewport:{width:640,height:400}});p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,300)));p.on('console',m=>{if(m.type()==='error'||/lost|GL_/i.test(m.text()))console.log('CON',m.text().slice(0,500));});
await p.addInitScript(()=>{try{localStorage.setItem('lm-nation','aldmoor');localStorage.setItem('lm-inn','yunhai');}catch(_){}
 const P=WebGL2RenderingContext.prototype,L=P.linkProgram,S=P.shaderSource,A=P.attachShader,src=new WeakMap(),at=new WeakMap();window.__T=[];window.__lost=0;P.shaderSource=function(s,t){src.set(s,t);return S.call(this,s,t);};P.attachShader=function(p,s){(at.get(p)||at.set(p,[]).get(p)).push(s);return A.call(this,p,s);};
 P.linkProgram=function(p){const t=performance.now();L.call(this,p);const ok=this.getProgramParameter(p,this.LINK_STATUS),d=performance.now()-t,f=(at.get(p)||[]).map(s=>src.get(s)||'').sort((a,b)=>b.length-a.length)[0]||'';const tag=/fkFace/.test(f)?'folk'+(/uX;/.test(f)?'-own':''):/shEnv/.test(f)?'shine':/phAuto/.test(f)?'photo':'';window.__T.push([Math.round(d),ok,f.length,tag,ok?'':(this.getProgramInfoLog(p)||'').slice(0,300),(f.match(/uniform [^;]*u[A-Z]\w+;/g)||[]).slice(-3).join('').slice(0,90)]);};
 addEventListener('webglcontextlost',e=>{window.__lost=performance.now();console.log('CONTEXT LOST '+Math.round(performance.now()));},true);});
const t0=Date.now();await p.goto('http://localhost:8080/index.html?shaders',{timeout:300000,waitUntil:'commit'});
const cap=(q,ms,v)=>Promise.race([q.catch(e=>String(e).slice(0,200)),new Promise(r=>setTimeout(()=>r(v),ms))]);
const say=async k=>console.log(k,Math.round((Date.now()-t0)/1000),JSON.stringify(await cap(p.evaluate(()=>{let i=null;try{i=[renderer.info.programs.length,renderer.info.render.triangles,started,terrainQueue,renderer.getContext().getParameter(renderer.getContext().getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)];}catch(e){i=String(e)}const T=__T;return{lost:__lost,n:T.length,sum:T.reduce((a,b)=>a+b[0],0),bad:T.filter(t=>!t[1]).length,i};}),25000,'busy')));
for(let i=0;i<60;i++){await p.waitForTimeout(5000);await say('wait');if(true===await cap(p.evaluate(()=>!!document.querySelector('#go')&&!document.querySelector('#go').disabled),20000,0))break;}
await p.screenshot({path:'out-'+n+'-1.png',timeout:60000}).catch(e=>console.log('noshot'));
await cap(p.evaluate(()=>{document.querySelector('#go').click();}),60000,0);
for(let i=0;i<24;i++){await p.waitForTimeout(8000);await say('ride');}
await p.screenshot({path:'out-'+n+'-2.png',timeout:60000}).catch(e=>console.log('noshot'));
const T=await cap(p.evaluate(()=>__T.slice().sort((a,b)=>b[0]-a[0]).slice(0,45)),60000,[]);for(const t of T)console.log(JSON.stringify(t));
await b.close();process.exit(0);})();
