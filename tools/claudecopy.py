"""The Claude copy of the game: the same thing in far fewer files, because an artifact may only hold 512.
python3 tools/claudecopy.py OUTDIR [live.json]
  Every script in index.html goes, in order, into js/b01.js, b02.js...; the ones fetched on the way to a country go into js/late-<country>.json, and landText (js/lands.js) takes them
  out again. Everything else is as it is in the repo (sounds: tools/sounds/pack.py). With live.json ({path: sha256}, from the artifact's own list) it prints what to send and what to remove.
  Bundles are cut at fixed scripts (CUTS), not by size, so changing one script only changes one bundle."""
import hashlib, json, os, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); out = sys.argv[1]; os.makedirs(out + '/js', exist_ok=True); rd = lambda f: open(os.path.join(R, f), encoding='utf-8').read()
html = rd('index.html'); tags = re.findall(r'<script src="((?:js|maps)/[^"?]+)"></script>\s*', html); early = set(tags); STEP = 14; new = {}
# the scripts countries ask for, by whoever asks first
late = {}
for f in tags:
    s = rd(f); marks = [(m.start(), m[1]) for m in re.finditer(r"(?:addLand\(\{k:|landFiles\()'(\w+)'", s)]
    for m in re.finditer(r"'(js/[\w/]+\.js)'", s):
        if m[1] in early or m[1] in late or not os.path.exists(os.path.join(R, m[1])): continue
        k = [n for p, n in marks if p < m.start()]; late[m[1]] = k[-1] if k else 'more'
packs = {}
for f, k in late.items(): packs.setdefault(f'js/late-{k}.json', {})[f] = rd(f)
for k, o in packs.items(): new[k] = json.dumps(o, ensure_ascii=False)
main = tags[-1]; body = tags[:-1]; names = []
for i in range(0, len(body), STEP):
    n = f'js/b{i // STEP + 1:02d}.js'; names.append(n); new[n] = '\n'.join(f'/* ---- {f} ---- */\n{rd(f)}' for f in body[i:i + STEP])
first = html.index(f'<script src="{tags[0]}"'); last = html.index(f'<script src="{main}"')
mid = html[first:last]; rest = re.sub(r'<script src="(?:js|maps)/[^"?]+"></script>\s*', '', mid)
assert not rest.strip(), 'something other than scripts between the scripts: ' + rest[:200]
html = html[:first] + '<script>window.LANDPACK=' + json.dumps({f: f'js/late-{k}.json' for f, k in late.items()}, separators=(',', ':')) + '</script>\n' + ''.join(f'<script src="{n}"></script>\n' for n in names) + html[last:]
new[main] = rd(main); new['index.html'] = re.sub(r'tot=\d+', 'tot=%d' % html.count('<script src='), html, count=1)
for k, s in new.items(): open(os.path.join(out, k), 'w', encoding='utf-8').write(s)
print(len(new), 'files,', len(late), 'fetched scripts in', len(packs), 'packs;', sum(len(s) for s in new.values()) // 1000, 'kB')
if len(sys.argv) > 2:
    live = json.load(open(sys.argv[2])); sha = lambda b: hashlib.sha256(b).hexdigest()
    send = [k for k, s in new.items() if live.get(k) != sha(s.encode())]
    for d in ('img', 'maps', 'models'):
        for p, _, fs in os.walk(os.path.join(R, d)):
            if p.endswith('img/news'): continue   # the launcher's
            for f in fs:
                q = os.path.relpath(os.path.join(p, f), R)
                if q in live and live[q] != sha(open(os.path.join(p, f), 'rb').read()): send.append(q)
                if q not in live: print('  not in the copy:', q)
    gone = [k for k in live if (k.startswith("js/") or k == "maps/aldmoor.js") and k not in new]; print('SEND', json.dumps(send)); print('REMOVE', len(gone)); json.dump({'send': send, 'remove': gone}, open(out + '/plan.json', 'w')); print('AFTER', len([k for k in live if k not in gone]) + len([k for k in send if k not in live]))
