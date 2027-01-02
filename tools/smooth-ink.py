# Saksham's lettering, from pixels to clean curves. Follows the edge of the ink, irons out the small wobbles of the hand, and writes it as an SVG.
# How much it irons depends on the curve: long strokes a lot, tight turns and round ends hardly, and sharp tips and joins stay where they are.
# python3 tools/smooth-ink.py IN.raw (one byte of ink per dot) WIDTH HEIGHT COLOUR OUT.svg [LONG] [at=X,Y] [no=X,Y]
import math, sys
src, W, H, colour, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]; LONG = float(sys.argv[6]) if len(sys.argv) > 6 else 120
raw = open(src, 'rb').read(); P = 2; w, h = W + 2 * P, H + 2 * P
ink = [0] * (w * h)
for y in range(H):
    for x in range(W): ink[(y + P) * w + x + P] = raw[y * W + x]
# the edge, where the ink is half there, between the dots
def cross(a, b): return (127.5 - a) / (b - a)
nxt = {}
for y in range(h - 1):
    for x in range(w - 1):
        a, b, c, d = ink[y * w + x], ink[y * w + x + 1], ink[(y + 1) * w + x + 1], ink[(y + 1) * w + x]; k = (a > 127) | (b > 127) << 1 | (c > 127) << 2 | (d > 127) << 3
        if k in (0, 15): continue
        T, R, B, L = ('h', x, y), ('v', x + 1, y), ('h', x, y + 1), ('v', x, y)
        for s, e in {1: [(L, T)], 2: [(T, R)], 3: [(L, R)], 4: [(R, B)], 5: [(L, T), (R, B)], 6: [(T, B)], 7: [(L, B)], 8: [(B, L)], 9: [(B, T)], 10: [(T, R), (B, L)], 11: [(B, R)], 12: [(R, L)], 13: [(R, T)], 14: [(T, L)]}[k]: nxt[s] = e
def spot(e):
    o, x, y = e
    return (x + cross(ink[y * w + x], ink[y * w + x + 1]) - P + .5, y - P + .5) if o == 'h' else (x - P + .5, y + cross(ink[y * w + x], ink[(y + 1) * w + x]) - P + .5)
loops = []
while nxt:
    s = next(iter(nxt)); loop = []; e = s
    while e in nxt: loop.append(spot(e)); e = nxt.pop(e)
    if len(loop) > 24: loops.append(loop)
def even(p):      # the same line, with a point every dot
    far = [0]; q = p + [p[0]]
    for i in range(len(p)): far.append(far[-1] + math.dist(q[i], q[i + 1]))
    n = max(12, round(far[-1])); r = []; j = 0
    for i in range(n):
        t = far[-1] * i / n
        while far[j + 1] < t: j += 1
        u = (t - far[j]) / max(1e-9, far[j + 1] - far[j]); r.append((q[j][0] + (q[j + 1][0] - q[j][0]) * u, q[j][1] + (q[j + 1][1] - q[j][1]) * u))
    return r
def gauss(p, s):
    k = range(-int(3 * s), int(3 * s) + 1); g = [math.exp(-i * i / 2 / s / s) for i in k]; t = sum(g); n = len(p)
    return [tuple(sum(p[(i + j) % n][a] * v for j, v in zip(k, g)) / t for a in (0, 1)) for i in range(n)]
def turn(p, i, r):
    n = len(p); a, b, c = p[(i - r) % n], p[i % n], p[(i + r) % n]; return (math.atan2(c[1] - b[1], c[0] - b[0]) - math.atan2(b[1] - a[1], b[0] - a[0]) + math.pi) % (2 * math.pi) - math.pi
def iron(x0, hold, lam):      # the line nearest to this one whose curve changes the least (bands of 3: what's on the diagonal, and the three beside it)
    n = len(x0); A = [[hold[i], 0., 0., 0.] for i in range(n)]; D = (-1., 3., -3., 1.)
    for i in range(n - 3):
        for a in range(4):
            for b in range(a, 4): A[i + a][b - a] += lam[i + 1] * D[a] * D[b]
    for i in range(n):
        for j in range(1, 4):
            if i + j < n:
                f = A[i][j] / A[i][0]
                for k in range(j, 4):
                    if i + k < n: A[i + j][k - j] -= f * A[i][k]
    res = []
    for c in (0, 1):
        y = [hold[i] * x0[i][c] for i in range(n)]
        for i in range(n):
            for j in range(1, 4):
                if i + j < n: y[i + j] -= A[i][j] / A[i][0] * y[i]
        for i in range(n - 1, -1, -1): y[i] = (y[i] - sum(A[i][j] * y[i + j] for j in range(1, 4) if i + j < n)) / A[i][0]
        res.append(y)
    return list(zip(*res))
d, marks, worst, moved, total, sharp = [], [], 0, 0, 0, 0
for p in loops:
    p = even(p); n = len(p); fine, soft = gauss(p, 1.3), gauss(p, 5)
    # a sharp point is a tip, or (the ink's on the left of the line, so it turns right) the nook where two strokes cross or part: that turns all at once, where a curve takes its time
    close, wide = [turn(fine, i, 4) for i in range(n)], [turn(fine, i, 12) for i in range(n)]
    sharpness = [max(abs(a) / 1.45, min(a / .36, b / .50, a / b / .62) if a > 0 and b > 0 else 0) for a, b in zip(close, wide)]
    corners = [i for i in range(n) if sharpness[i] > 1 and sharpness[i] == max(sharpness[(i + j) % n] for j in range(-9, 10))]
    for v in sys.argv:      # (at=X,Y: one it should have found there and didn't)
        if v.startswith('at='):
            x, y = map(float, v[3:].split(',')); i = min(range(n), key=lambda i: math.dist(p[i], (x, y)))
            if math.dist(p[i], (x, y)) < 9: i = max(range(i - 9, i + 10), key=lambda j: turn(fine, j, 6)) % n; corners = sorted({*corners, i})
        if v.startswith('no='): x, y = map(float, v[3:].split(',')); corners = [i for i in corners if math.dist(p[i], (x, y)) > 4]      # (no=X,Y: one that should be round)
    sharp += len(corners); marks += [fine[i] for i in corners]
    # how long a wobble has to be to stay: three times as long as the turn is wide
    bend = [abs(turn(soft, i, 5)) / 5 for i in range(n)]
    for c in corners:      # (next to a sharp point it goes by how the line bends a little further on)
        for j in range(20):
            for z in (1, -1): bend[(c + z * j) % n] = abs(turn(soft, c + z * 20, 5)) / 5
    keep = [min(LONG, max(11, 3.2 / max(k, 1e-4))) for k in bend]; near = [min(keep[(i + j) % n] for j in range(-7, 8)) for i in range(n)]; near = [math.exp(sum(math.log(near[(i + j) % n]) for j in range(-7, 8)) / 15) for i in range(n)]
    def piece(i, m, ends):
        idx = [(i + j) % n for j in range(m)]; hold = [1.] * m
        if ends: hold[0] = hold[-1] = 1e5
        return iron([p[k] for k in idx], hold, [(near[k] / 2 / math.pi) ** 6 for k in idx])
    bits = []
    if corners:
        for a, b in zip(corners, corners[1:] + [corners[0] + n]): bits.append((piece(a, b - a + 1, True), True) if b - a > 5 else ([p[k % n] for k in range(a, b + 1)], True))
    else: m = min(n, 300); q = piece(-m, n + 2 * m, False)[m:m + n]; bits.append((q + [q[0]], False))
    at = 0; first = None; now = None
    for q, open_ in bits:
        base = corners[0] if corners else 0
        for j, z in enumerate(q):
            o = p[(base + at + j) % n]; e = min(math.dist(z, p[(base + at + j + k) % n]) for k in range(-3, 4)); worst = max(worst, e); moved += e; total += 1
        # as few curves as it takes: a point every few dots, closer where it turns
        pick = [0]
        while pick[-1] < len(q) - 1: pick.append(min(len(q) - 1, pick[-1] + max(2, min(9, round(near[(base + at + pick[-1]) % n] / 8)))))
        if len(pick) > 2 and pick[-1] - pick[-2] < 2: pick.pop(-2)
        def slope(i):
            m = len(q)
            if open_: a, b = max(0, i - 1), min(m - 1, i + 1)
            else: a, b = (i - 1) % (m - 1), (i + 1) % (m - 1)
            v = (q[b][0] - q[a][0], q[b][1] - q[a][1]); l = math.hypot(*v) or 1; return v[0] / l, v[1] / l
        if first is None: first = now = q[0]; d.append('M%.2f %.2f' % now); r = now = (round(now[0], 2), round(now[1], 2))
        for a, b in zip(pick, pick[1:]):
            A, B, l = q[a], q[b], math.dist(q[a], q[b]) / 3; s, t = slope(a), slope(b); c = [round(v, 2) for v in (A[0] + s[0] * l - now[0], A[1] + s[1] * l - now[1], B[0] - t[0] * l - now[0], B[1] - t[1] * l - now[1], B[0] - now[0], B[1] - now[1])]
            d.append('c' + ' '.join('%g' % v for v in c).replace(' -', '-')); now = (now[0] + c[4], now[1] + c[5])
        at += len(q) - 1
    d.append('z')
open(out, 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><path fill="{colour}" fill-rule="evenodd" d="{"".join(d)}"/></svg>\n')
print(out, 'outlines', len(loops), 'sharp points', sharp, 'moved: on average %.2f, at most %.2f dots' % (moved / total, worst))
if '-v' in sys.argv: print(*('%d,%d' % m for m in marks))
