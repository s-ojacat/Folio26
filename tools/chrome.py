# The metal cursor's pictures (V13): an arrow and a pointing hand, drawn from scratch as inflated chrome. Each is an outline, a round rim, a groove, and a soft pillow in the middle.
#   python3 tools/chrome.py v13/assets/cursor        (add a size to look at them closely: ... /some/folder 480)
import math, struct, sys, zlib
from multiprocessing import get_context
mix = lambda a, b, t: a + (b - a) * t
def step(a, b, x): x = max(0., min(1., (x - a) / (b - a))); return x * x * (3 - 2 * x)
def smin(a, b, k): h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25
def bone(x, y, a, b, r, s=None):
    dx, dy = b[0] - a[0], b[1] - a[1]; h = max(0., min(1., ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return math.hypot(x - a[0] - dx * h, y - a[1] - dy * h) - mix(r, r if s is None else s, h)
def poly(x, y, P):
    d, inside = 9., False
    for i in range(len(P)):
        a, b = P[i - 1], P[i]; dx, dy = b[0] - a[0], b[1] - a[1]; h = max(0., min(1., ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); d = min(d, math.hypot(x - a[0] - dx * h, y - a[1] - dy * h))
        if (a[1] > y) != (b[1] > y) and x < a[0] + dx * (y - a[1]) / dy: inside = not inside
    return -d if inside else d
# the outlines, in a square from 0 to 1, y down. Negative is inside
R = .062; ARROW = [(.122, .128), (.222, .752), (.398, .590), (.560, .872), (.672, .806), (.512, .528), (.752, .490)]
def arrow(x, y): return poly(x, y, ARROW) - R
def hand(x, y):
    palm = poly(x, y, [(.420, .560), (.372, .640), (.462, .770), (.680, .770), (.728, .620), (.722, .560)]) - .115
    d = smin(palm, bone(x, y, (.190, .530), (.390, .700), .078, .100), .05)
    for a, b, r in [((.385, .155), (.385, .560), .088), ((.535, .400), (.530, .560), .080), ((.665, .440), (.650, .580), .076), ((.775, .490), (.755, .620), .068)]: d = smin(d, bone(x, y, a, b, r), .018)
    return d
SHAPES = {'arrow': (arrow, (.085, .085)), 'hand': (hand, (.385, .085))}
RIM, SOFT, M = .042, .030, 110
def edge(s):      # the rim, a groove, and the shoulder of the pillow
    if s <= 0: return 0.
    if s < RIM: return .024 * math.sqrt(max(0., 1 - (2 * s / RIM - 1) ** 2)) + .008 * s / RIM
    u = min(1., (s - RIM) / SOFT); return .008 + .020 * math.sin(u * math.pi / 2)
def swell(f):      # the pillow: what a sheet held along the groove does when it's blown up. Gives its slopes, on a grid
    at = [(i, j) for j in range(1, M) for i in range(1, M) if -f(i / M, j / M) > RIM]; u = [[0.] * (M + 1) for _ in range(M + 1)]
    for _ in range(260):
        for i, j in at: u[j][i] += 1.86 * ((u[j][i - 1] + u[j][i + 1] + u[j - 1][i] + u[j + 1][i] + 1 / M / M) / 4 - u[j][i])
    h = [[math.sqrt(v + .0006) * .80 for v in r] for r in u]; g = lambda i, j: (h[max(0, min(M, j))][max(0, min(M, i))])
    return [[((g(i + 2, j) - g(i - 2, j)) * M / 4, (g(i, j + 2) - g(i, j - 2)) * M / 4) for i in range(M + 1)] for j in range(M + 1)]
SWELL = {}
def chrome(nx, ny, nz):      # (ny: up) a studio round it: a big soft light up on the left, a dark floor, a glow from below
    ry, rx = 2 * nz * ny, 2 * nz * nx; k = ry * .86 - rx * .50
    c = mix(.56, 1., step(-.04, .40, k)); c = mix(c, .66, step(.62, .90, k)); c = mix(c, .07, step(-.16, -.44, k)); c = mix(c, .82, step(-.60, -.86, k)); return mix(c, .42, step(.45, .10, nz) * .7)
def shade(f, x, y):
    e = .003; s = -f(x, y); gx = (edge(-f(x + e, y)) - edge(-f(x - e, y))) / (2 * e); gy = (edge(-f(x, y + e)) - edge(-f(x, y - e))) / (2 * e)
    if s > RIM: G = SWELL[f.__name__]; i, j = int(x * M), int(y * M); a, b = x * M - i, y * M - j; q = step(RIM, RIM + SOFT, s); gx, gy = [g + q * mix(mix(G[j][i][n], G[j][i + 1][n], a), mix(G[j + 1][i][n], G[j + 1][i + 1][n], a), b) for n, g in ((0, gx), (1, gy))]
    l = math.sqrt(gx * gx + gy * gy + 1); nx, ny, nz = -gx / l, gy / l, 1 / l; c = chrome(nx, ny, nz); k = 2 * nz * (ny * .80 - nx * .60); c = mix(c, mix(.40, .76, step(-.75, .05, k)) + .22 * step(.0, .62, k), .86 * step(RIM + SOFT * .55, RIM + SOFT * 1.5, s)); c *= 1 - .6 * math.exp(-((s - RIM) / .007) ** 2); return c * mix(.45, 1, step(0, .012, s))
def row(job):
    name, n, size, j, grow = job; f, (hx, hy) = SHAPES[name]; out = bytearray([0]); K = 4 if n < 200 else 2
    for i in range(n):
        c = a = 0.
        for q in range(K * K):
            x, y = (i + (q % K + .5) / K) / n, (j + (q // K + .5) / K) / n; x = hx + (x - hx) / grow; y = hy + (y - hy) / grow
            if f(x, y) < 0: a += 1; c += shade(f, x, y)
        v = c / a if a else 0; out += bytes([min(255, int(255 * v * t)) for t in (.985, .995, 1.02)] + [round(255 * a / K / K)])
    return bytes(out)
def png(path, name, n, grow, pool):
    rows = pool.map(row, [(name, n, n, j, grow) for j in range(n)], 8); part = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + part(b'IHDR', struct.pack('>IIBBBBB', n, n, 8, 6, 0, 0, 0)) + part(b'IDAT', zlib.compress(b''.join(rows), 9)) + part(b'IEND', b''))
if __name__ == '__main__':
    to, big = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 0
    for f, _ in SHAPES.values(): SWELL[f.__name__] = swell(f)
    with get_context('fork').Pool(4) as pool:
        for name in SHAPES:
            if big: png(f'{to}/metal-{name}-big.png', name, big, 1, pool); continue
            for end, grow in (('', 1), ('-press', .9)):
                for n, at in ((54, ''), (108, '@2x')): png(f'{to}/metal-{name}{end}{at}.png', name, n, grow, pool)
