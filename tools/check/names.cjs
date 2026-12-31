/* two things with one name. Every script shares one space, so window.x=... in one file quietly takes the place of function x in another: that's how drawing the map once threw people out of the desktop app.
     node tools/check/names.cjs     nothing printed but the count: fine */
const fs=require('fs'),path=require('path'),top=path.join(__dirname,'../..'),F=[],walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(p.endsWith('.js'))F.push(p);}};walk(path.join(top,'js'));
const T=new Map(),OK=new Set(['spinWheels']);let bad=0;const S=F.map(f=>[path.relative(top,f),fs.readFileSync(f,'utf8')]);
for(const[f,s]of S)for(const m of s.matchAll(/^(?:async )?(?:function\*? ?|const |let |var |class )(\w+)/gm))if(!T.has(m[1]))T.set(m[1],f);
for(const[f,s]of S)for(const m of s.matchAll(/\b(?:window|self|globalThis)\.(\w+)\s*=(?!=)/g))if(T.has(m[1])&&!OK.has(m[1])){bad++;console.log(m[1]+': set on window in '+f+', and made in '+T.get(m[1]));}
console.log(F.length+' files, '+bad+' names used twice');process.exitCode=bad?1:0;
