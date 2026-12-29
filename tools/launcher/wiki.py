"""Rummage, the game's own encyclopaedia (js/ltpedia.js), as wiki.json for launcher.html: {d: drawers, c: [[id, title, drawer, facts, words]...]}. Links are [id|words].
python3 tools/launcher/wiki.py PAGE THREEDIR   PAGE: where the game's being served. Needs playwright and Chrome. Run it when cards have changed; the ship script does."""
import asyncio, json, os, re, sys
from playwright.async_api import async_playwright
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'wiki.json')
JS = r"""()=>{const A=rmAll(),low=(id,was)=>rmLow(A.get(id),was),fix=s=>String(s).replace(/\[([^|\]]+)(?:\|([^\]]+))?\]/g,(m,a,b,i,t)=>a.includes('.last')?(b||a):A.has(a)?'['+a+'|'+(b||low(a,t.slice(0,i)))+']':(b||a)),
 fm=[...A.values()].filter(c=>c.id.startsWith('fm-')).map(c=>'['+c.id+'|'+c.t+']').join(', ');
 const hush=s=>typeof YPWORDS!=='undefined'&&YPWORDS.test(s);
 return{d:RMDR,c:[...A.values()].filter(c=>!hush(c.t)).map(c=>[c.id,c.t,c.d,(c.f||[]).filter(f=>!String(f[1]).startsWith('@seen')&&!hush(f[1])).map(f=>[f[0],fix(rmNum(String(f[1])))]),c.w.filter(w=>w!=='@restlist'&&!hush(w)).map(w=>fix(rmNum(w.replace('@radiolist',fm))))])};}"""
def local(route):
    u = route.request.url; T = sys.argv[2]
    if 'three.min.js' in u: return route.fulfill(path=T + '/build/three.min.js')
    m = re.search(r'three@0\.128\.0/(examples/js/.*)$', u)
    return route.fulfill(path=T + '/' + m.group(1), headers={'content-type': 'application/javascript'})
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(); await pg.route('**/three.min.js', local); await pg.route('**/three@0.128.0/**', local); await pg.goto(sys.argv[1], timeout=300000)
        for _ in range(90):
            await pg.wait_for_timeout(1000)
            if await pg.evaluate("!document.querySelector('#go').disabled"): break
        o = await pg.evaluate(JS); await b.close()
    assert len(o['c']) > 100; json.dump(o, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print(len(o['c']), 'cards')
asyncio.run(main())
