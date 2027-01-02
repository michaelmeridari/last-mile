"""What the desktop app has to fetch, for launcher.html: files.json = {v, f: {path: [git's own hash of it, bytes]}, x: [scripts from elsewhere]}.
python3 tools/launcher/files.py VERSION   (after git add, before the commit; the ship script does it)
Also news.json: the news, the keys, and what's in Rummage (wiki.json is made by wiki.py)."""
import json, os, re, subprocess, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); os.chdir(R)
skip = re.compile(r'^(\.|tools/|desktop/|worker/|docs/|app/|maps/index|node_modules/|README|package|wrangler|sw\.js|open\.html|version\.json|files\.json|sounds/prompts)')
rd = lambda f: open(f, encoding='utf-8').read()
# the news and the keys, straight out of the scripts
js = "const vm=require('vm'),fs=require('fs'),cut=(f,a)=>{const s=fs.readFileSync(f,'utf8'),i=s.indexOf(a);let d=0,q=0;for(let k=i+a.length-1;k<s.length;k++){const c=s[k];if(q){if(c==='\\\\')k++;else if(c===q)q=0;continue;}if('\\'\"`'.includes(c)){q=c;continue;}if(c==='[')d++;if(c===']'&&!--d)return vm.runInNewContext(s.slice(i+a.length-1,k+1));}};process.stdout.write(JSON.stringify({news:cut('js/ltweb.js','const LTNEWS=['),keys:cut('js/keys.js','const KEY_GROUPS=[')}))"
n = json.loads(subprocess.check_output(['node', '-e', js])); s = json.dumps(n, ensure_ascii=False, separators=(',', ':'))
if not os.path.exists('news.json') or rd('news.json') != s: open('news.json', 'w', encoding='utf-8').write(s)
subprocess.check_call(['git', 'add', 'news.json'])
f = {}
for l in subprocess.check_output(['git', 'ls-files', '-s', '-z']).decode().split('\0'):
    if not l: continue
    m, p = l.split('\t'); h = m.split()[1]
    if skip.match(p): continue
    f['/' if p == 'index.html' else '/' + p] = [h[:16], os.path.getsize(p)]
x = [u for u in re.findall(r'(?:src|href)="(https://[^"]+)"', rd('index.html')) if 'css2' in u or u.endswith('.js')]
json.dump({'v': sys.argv[1], 'f': f, 'x': x}, open('files.json', 'w', encoding='utf-8'), separators=(',', ':'))
print(len(f), 'files,', sum(v[1] for v in f.values()) // 1000000, 'MB')
