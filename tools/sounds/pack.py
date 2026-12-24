"""Put the short clips together in a few files, for the copy of the game that may only hold 512 files.
python3 tools/sounds/pack.py OUTDIR   writes OUTDIR/manifest.json and OUTDIR/pack-*.bin; radio music stays as it is, presenters and jingles go together by station."""
import json, os, sys, zlib
S = os.path.join(os.path.dirname(__file__), '..', '..', 'sounds'); out = sys.argv[1]; N = 6
os.makedirs(out, exist_ok=True); m = json.load(open(os.path.join(S, 'manifest.json'))); P = [bytearray() for _ in range(N)]; ix = {}; R = {}
for k in sorted(m):
    if k.startswith('radio-'):                           # music streams, so it stays loose; presenters and jingles go in one file a station
        if '-dj-' not in k and '-ident' not in k: continue
        st = k.split('-')[1]; b = R.setdefault(st, bytearray())
        for f in m[k]['files']:
            d = open(os.path.join(S, f), 'rb').read(); ix[f] = [f'pack-radio-{st}.bin', len(b), len(d)]; b += d
        continue
    n = zlib.crc32(k.encode()) % N                       # the same sound always lands in the same file, so adding one changes only one
    for f in m[k]['files']:
        d = open(os.path.join(S, f), 'rb').read(); ix[f] = [f'pack-{n}.bin', len(P[n]), len(d)]; P[n] += d
for n, p in enumerate(P): open(os.path.join(out, f'pack-{n}.bin'), 'wb').write(p)
for st, p in R.items(): open(os.path.join(out, f'pack-radio-{st}.bin'), 'wb').write(p)
m['_pack'] = ix; json.dump(m, open(os.path.join(out, 'manifest.json'), 'w'), ensure_ascii=False)
print(len(ix), 'clips in', N, 'files', [len(p) // 1000 for p in P], 'kB')
