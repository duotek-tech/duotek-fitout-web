"""The walk: where the camera is and where it looks, for a distance y from the front doors (metres)."""
import math
EYE = 1.6
WIDE = dict(size=(1600, 900), lens=0.95, aim=0.47)     # lens: height of the view at one metre
TALL = dict(size=(720, 1280), lens=1.25, aim=0.47)
START, FINISH = 5.0, 29.3
SIDE = [(9.3, 0), (14, 0), (18, .06), (21.4, .5), (23, .52), (27.6, .54), (29.3, .78)]
TURN = [(8.3, 0), (10.2, 27), (12.7, 6), (15.2, 40), (17.3, 35), (20.2, 3), (21.6, -5), (23.4, -32), (25.0, -27), (27.2, -3), (28.2, -3), (29.3, -22)]
# Upright screens see less to the sides, so the visitor turns further.
TURN_TALL = [(7.6, 0), (9.9, 44), (12.4, -5), (14.8, 55), (17.4, 51), (20.3, 3), (21.6, -8), (23.2, -44), (24.4, -40), (26.4, -6), (28.2, -3), (29.3, -31)]



def curve(keys, y):
    """A smooth line through the keys that never overshoots."""
    if y <= keys[0][0]: return keys[0][1]
    if y >= keys[-1][0]: return keys[-1][1]
    n = len(keys); d = [(keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]) for i in range(n - 1)]
    m = [0.0] * n
    for i in range(1, n - 1): m[i] = 0 if d[i - 1] * d[i] <= 0 else 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])
    i = next(i for i in range(n - 1) if y <= keys[i + 1][0]); h = keys[i + 1][0] - keys[i][0]; t = (y - keys[i][0]) / h
    return (keys[i][1] * (1 + 2 * t) * (1 - t) ** 2 + h * m[i] * t * (1 - t) ** 2 + keys[i + 1][1] * t * t * (3 - 2 * t) + h * m[i + 1] * t * t * (t - 1))


def pose(y, tall=False):
    return curve(SIDE, y), y, EYE, curve(TURN_TALL if tall else TURN, y)


def slide(y, start, end):
    t = min(1, max(0, (y - start) / (end - start))); return t * t * (3 - 2 * t)


def doors(y):
    """How far the glass door of the meeting room and the oak door of the senior office are open."""
    return slide(y, 18.7, 20.9), slide(y, 25.0, 27.2)


def stations(tall, count):
    """Evenly spread places on the walk. A turn of 20 degrees counts as much as one metre."""
    fine = [START + (FINISH - START) * i / 4000 for i in range(4001)]; far = [0.0]
    for a, b in zip(fine, fine[1:]): far.append(far[-1] + math.hypot(b - a, (pose(b, tall)[3] - pose(a, tall)[3]) / 20))
    out, j = [], 0
    for i in range(count):
        want = far[-1] * i / (count - 1)
        while j < 3999 and far[j + 1] < want: j += 1
        out.append(fine[j] + (fine[j + 1] - fine[j]) * min(1, max(0, (want - far[j]) / (far[j + 1] - far[j]))))
    return out, far[-1]


BETWEEN = 4                                              # film frames per true frame


def count(tall):
    return round(stations(tall, 2)[1] / .25) + 1


def film(tall):
    """Places of the film frames. They never fall on a true frame, so all are equally sharp."""
    keys, _ = stations(tall, count(tall)); out = []
    for a, b in zip(keys, keys[1:]): out += [a + (b - a) * (i + .5) / BETWEEN for i in range(BETWEEN)]
    return keys, out
