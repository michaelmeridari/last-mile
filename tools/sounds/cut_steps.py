# Cut single footsteps out of longer walking recordings, and level clips so they sit together.
# Needs ffmpeg and numpy. Usage: python3 tools/sounds/cut_steps.py src.mp3 step-pave 5
import subprocess, sys, numpy as np
SR = 44100
def rd(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()
def wr(p, a):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '128k', p], input=a.astype(np.float32).tobytes(), check=True)
def env(a):
    n = len(a) // 441
    return np.sqrt((a[:n * 441].reshape(n, 441) ** 2).mean(1) + 1e-12)
def level(a, db):
    """bring the loud part of a clip to `db`, never clipping"""
    e = env(a); act = e[e > e.max() * .12]
    g = 10 ** (db / 20) / np.sqrt((act ** 2).mean())
    return a * min(g, .95 / np.abs(a).max())
def cut(src, name, count, wide):
    a = rd(src); s = np.convolve(env(a), np.ones(wide) / wide, 'same'); n = len(s)
    pk = [i for i in range(4, n - 10) if s[i] == s[max(0, i - 22):i + 23].max() and s[i] > s.max() * .3]
    med = np.median([s[i] for i in pk]); pk.sort(key=lambda i: abs(np.log(s[i] / med)))     # the most typical steps
    out = 0
    for i in pk:
        if out == count: break
        j = i
        while j > 0 and i - j < (22 if wide > 9 else 9) and s[j] > s[i] * .12: j -= 1
        later = [q for q in pk if q > i]; end = min(j + (52 if wide > 9 else 34), (min(later) - (16 if wide > 9 else 6)) if later else n)
        c = a[j * 441:end * 441].copy(); fi = min(130, len(c)); fo = min(2600, len(c) // 2)
        c[:fi] *= np.linspace(0, 1, fi); c[-fo:] *= np.linspace(1, 0, fo) ** 1.5
        out += 1; wr(f'sounds/{name}-{out}.mp3', level(c, -17)); print(name, out, f'{len(c)/SR:.2f}s from {j*10}ms')
if __name__ == '__main__':
    cut(sys.argv[1], sys.argv[2], int(sys.argv[3]), 21 if 'grass' in sys.argv[2] else 7)
