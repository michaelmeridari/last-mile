# Level clips so they sit together, and fold the end of each loop into its start so the join can't be heard.
# Usage: python3 tools/sounds/level_loops.py   (run once on fresh clips from make_sounds.mjs)
import sys, numpy as np
sys.argv = [sys.argv[0]]
from cut_steps import rd, wr, level, SR
LOOPS = {'birds-loop-1': -24, 'birds-loop-2': -24, 'moor-wind-loop-1': -25, 'coast-loop-1': -23, 'forest-loop-1': -30, 'night-field-loop-1': -26}
ONCE = {'gull-1': -17, 'gull-2': -17, 'sheep-1': -17, 'sheep-2': -17, 'coop-horn-1': -13}
for k, db in LOOPS.items():
    a = rd(f'sounds/{k}.mp3'); n = int(1.5 * SR); t = np.linspace(0, np.pi / 2, n)
    b = a[:-n].copy(); b[:n] = a[:n] * np.sin(t) + a[-n:] * np.cos(t); wr(f'sounds/{k}.mp3', level(b, db))
for k, db in ONCE.items():
    a = level(rd(f'sounds/{k}.mp3'), db); f = 1800; a[:80] *= np.linspace(0, 1, 80); a[-f:] *= np.linspace(1, 0, f); wr(f'sounds/{k}.mp3', a)
