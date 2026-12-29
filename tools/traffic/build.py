"""The traffic for the server (worker/index.js). python3 tools/traffic/build.py PAGE THREEDIR
   worker/roads.bin  every road, junction, set of lights and place to stop, as the game (served at PAGE) works them out
   worker/cars.js    the game's own driving, js/traffic.js and js/callers.js, with stand-ins for what's only there to be looked at
   Run it when any of that has changed; the ship script does. Needs playwright and Chrome."""
import asyncio, base64, json, os, re, sys
from playwright.async_api import async_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); rd = lambda f: open(os.path.join(ROOT, f), encoding='utf-8').read()
JS = r"""async()=>{await landsAll();
 const R=ROADS,ri=new Map(R.map((r,i)=>[r,i])),N=GEDGES.filter(e=>ri.has(e.r)),n=R.reduce((s,r)=>s+r.n,0),F=new Float32Array(n*3),L=new Uint8Array(n),q2=v=>Math.round(v*100)/100,q4=v=>Math.round(v*1e4)/1e4;let k=0;const tan=[];
 const roads=R.map((r,i)=>{r.pts.forEach((p,j)=>{F[k*3]=p.x;F[k*3+1]=p.y;F[k*3+2]=p.z;L[k++]=p.lim;const a=r.pts[Math.max(0,j-1)],b=r.pts[Math.min(r.n-1,j+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;if(Math.hypot((b.x-a.x)/l-p.tx,(b.z-a.z)/l-p.tz)>.002)tan.push([i,j,q4(p.tx),q4(p.tz)]);});
   const o={cls:r.cls,n:r.n,half:r.half,pri:r.pri};for(const f of['wide','closed','tunnel','taper','home','still'])if(r[f])o[f]=r[f];if(r.nv)o.nv=1;return o;});
 const ei=new Map(N.map((e,i)=>[e,i]));CLP.S||clBuild();CLP.air||clAir();
 const way=W=>({X:[...W.X].map(q2),Z:[...W.Z].map(q2),V:[...W.V].map(q2)});
 /* how big each of them is, in the clothes it wears in each country, and where its wheels are */
 const dims=()=>({l:q4(D.halfLen),w:q4(D.halfWid),a:(D.axles||[]).filter(q=>q[0]&&!(v0.trailer&&!D.g&&q[0].parent===v0.trailer)).map(q=>q4(q[0].position.z))});let D,v0;
 const at=k=>2+LANDX.findIndex(l=>l.k===k),cars=traffic.map(v=>{v0=v;D=v;const w=v.dmWas||v.ttWas||v.yuWas||v.alWas;const o={0:(D=w?{...w}:v,dims())};if(v.model==='artic')o[0].t=1;
   for(const[k,f]of[['dalmalio',dmBody],['tortanya',thBody],['altanuur',alBody],['yunhai',ykBody]]){D=f(v);o[at(k)]=dims();}return o;});
 const b64=async a=>{const b=new Blob([a]);return new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b);});};
 return{h:{n,roads,tan,nodes:GNODES.map(p=>[q2(p.x),q2(p.y),q2(p.z),p.mw?1:0]),edges:N.map(e=>[ri.get(e.r),q4(e.s0),q4(e.s1),e.a.id,e.b.id,+e.fwd,+e.bwd]),
   sigs:SIGS.map(S=>[S.n.id,q4(S.off),S.arms.map(a=>[ei.get(a.e),a.dir,q2(a.stop),a.grp])]),
   stops:CLP.S.map(S=>({k:S.k,r:ri.get(S.r),e:S.e,a:q2(S.a),to:q2(S.to),p:S.p,Y:q2(S.Y),hold:S.hold,first:S.first?1:0,E_:S.E_,x:q2(S.x),z:q2(S.z),berths:S.berths.map(b=>({in:way(b.in),out:way(b.out),t:b.t,hold:b.hold}))})),
   lands:LANDX.map(l=>[l.k,l.x0,l.x1,l.z0,l.z1]),WB,cars},f:await b64(F),l:await b64(L)};}"""
def local(route):
    u = route.request.url; T = sys.argv[2]
    if 'three.min.js' in u: return route.fulfill(path=T + '/build/three.min.js')
    m = re.search(r'three@0\.128\.0/(examples/js/.*)$', u)
    return route.fulfill(path=T + '/' + m.group(1), headers={'content-type': 'application/javascript'})
def cut(s, a, b):   # from a up to b, each of which has to be there just the once
    assert s.count(a) == 1, (a, s.count(a)); i = s.index(a); j = s.index(b, i + 1); return s[i:j]
def line(s, a): return cut(s, a, '\n') + '\n'
def code():
    core, ter, net, graph, sig, co, tr, cl, dm = map(rd, ['js/core.js', 'js/am/terrain.js', 'js/am/net.js', 'js/am/graph.js', 'js/signals.js', 'js/coop.js', 'js/traffic.js', 'js/callers.js', 'js/dmcarry.js'])
    pack = ''.join(line(co, a) for a in ['function trafficPack(k)', 'const TRPM=', 'function trafficOpen(q)']) + cut(co, 'function adoptCar(v)', 'function netCar(')
    base = ''.join(line(core, a) for a in ['const clamp =', 'const lerp =', 'const smooth =']) + cut(rd('js/shift.js'), 'const C91=', '/*' if False else '\n') + '\n' + ''.join(m + '\n' for m in re.findall(r'^const (?:c1|c2|d1|d2)=.*$', rd('js/shift.js'), re.M)) + line(dm, 'const c3=')
    pre = open(os.path.join(ROOT, 'tools/traffic/pre.js'), encoding='utf-8').read(); post = open(os.path.join(ROOT, 'tools/traffic/post.js'), encoding='utf-8').read()
    roads = 'const RC=' + cut(net, 'const RC={', 'const ROADS=')[len('const RC='):] + line(net, 'const halfAt=') + cut(net, 'function roadAt(x,z,prefY){', '/* on a pavement?') + cut(graph, 'function roadIndexAt(r,s)', '/* the nearest point on the network')
    lights = line(sig, 'function sigPhase(S,g)') + line(sig, 'const armOf=')
    far = line(tr, 'const carFar='); traffic = tr.replace(far, 'const carFar=mp=>{let d=1e9;for(const r of RIDERS)d=Math.min(d,Math.max(Math.abs(mp.x-r.x),Math.abs(mp.z-r.z)));return d;};\n')
    return '/* made by tools/traffic/build.py out of js/traffic.js, js/callers.js and tools/traffic/*.js. Change those, not this */\n' + pre.replace('/*BASE*/', base).replace('/*ROADS*/', roads).replace('/*LIGHTS*/', 'const SIG_CYC=46;\n' + lights) + traffic + '\n' + cl + '\n' + pack + '\n' + post
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(); await pg.route('**/three.min.js', local); await pg.route('**/three@0.128.0/**', local); await pg.goto(sys.argv[1], timeout=300000)
        for _ in range(90):
            await pg.wait_for_timeout(1000)
            if await pg.evaluate("!document.querySelector('#go').disabled"): break
        o = await pg.evaluate(JS); await b.close()
    h = json.dumps(o['h'], separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); f, l = base64.b64decode(o['f']), base64.b64decode(o['l']); n = o['h']['n']
    assert len(o['h']['edges']) > 1000 and len(f) == n * 12 and len(l) == n and len(o['h']['stops']) > 20
    open(os.path.join(ROOT, 'worker/roads.bin'), 'wb').write(len(h).to_bytes(4, 'little') + h + f + l)
    print(len(o['h']['edges']), 'stretches,', len(o['h']['stops']), 'places to stop,', (4 + len(h) + len(f) + len(l)) // 1024, 'KB')
open(os.path.join(ROOT, 'worker/cars.js'), 'w', encoding='utf-8').write(code())
if len(sys.argv) > 2: asyncio.run(main())
