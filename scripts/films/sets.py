"""The seven sets. Each function builds one and returns pose(u). The subject stands in the right two thirds:
the left and the bottom of the picture fade into the box it's in."""
from studio import *


# HAEE: the subway of its patent. The express runs straight through, the local stops three times.
def haee():
    studio(key=950, fill=300)
    floor(material("table", "#f3ecdc", 0.55))
    y0 = 0.62
    red = rounded([(-9, y0 + 0.17), (-1.9, y0 + 0.17), (-1.0, 1.15), (9, 1.15)], 0.55)
    blue = rounded([(-9, y0 - 0.17), (-1.9, y0 - 0.17), (-0.75, -0.72), (9, -0.72)], 0.55)
    for way, colour in ((red, "#f23a1f"), (blue, "#1a56ea")):
        t = tube(way, 0.155, material("line", colour, 0.22, coat=1))
        t.location.z = 0.1
    red, blue = Way(red), Way(blue)
    white = material("white", "#ffffff", 0.3, coat=0.6)
    ink = material("ink", "#141518", 0.35, coat=0.4)
    stops = [0.15, 1.35, 2.55]
    lamps = []
    for x in stops:
        rod(0.25, 0.1, ink, (x, -0.72, 0.235), round_=0.04)
        m = material("stop", "#ffffff", 0.3, glow=0)
        rod(0.17, 0.12, m, (x, -0.72, 0.24), round_=0.03)
        lamps.append(m)
    block((0.42, 0.9, 0.3), 0.14, ink, (-1.75, y0, 0.17))
    block((0.24, 0.72, 0.32), 0.1, white, (-1.75, y0, 0.18))

    def train():
        cars = []
        for i in range(3):
            g = empty("train")
            block((0.5, 0.34, 0.3), 0.14, white, (0, 0, 0.44), g, 10)
            block((0.34, 0.348, 0.1), 0.045, ink, (0, 0, 0.48), g, 6)
            cars.append(g)
        return cars

    fast = [train(), train()]
    slow = train()

    def put(cars, way, d):
        for i, c in enumerate(cars):
            s = d - i * 0.54
            p, _ = way.go(s)
            c.location = (p.x, p.y, 0)
            c.rotation_euler.z = way.turned(s, 0.2)

    look = camera((-0.9, -7.6, 6.1), (0.3, 0.02, 0.1), 66, (0.7, -0.5, 0.4), 0.8)
    at = [blue.near((x, -0.72)) + 0.54 for x in stops]
    legs = [at[0] - 4.9, *at, at[2] + 4.9]

    def pose(u):
        for k, cars in enumerate(fast):
            put(cars, red, mix(red.near((-6, 0)), red.near((7.4, 1.15)), (u + k * 0.5) % 1))
        v = (u + 0.42) % 1 * 4
        i = min(3, int(v))
        put(slow, blue, mix(legs[i], legs[i + 1], ease((v - i) * 1.35)))
        for k, m in enumerate(lamps):
            on = ease(1 - abs(v - (k + 0.88)) * 3.2)
            c = linear("#ffffff"), linear("#ffc21a")
            socket(m, "Base Color").default_value = (*[mix(a, b, on) for a, b in zip(*c)], 1)
            socket(m, "Emission Color").default_value = (*c[1], 1)
            socket(m, "Emission Strength").default_value = on * 1.6
        s = math.sin(TAU * u)
        look((-0.9 + 0.12 * s, -7.6, 6.1))

    return pose


# Cricket: a delivery the way the umpires see it again. Its path so far, where it will go, and the stumps.
def cricket():
    studio(key=1000, fill=420, world="#f2fff4", sky_=0.6)
    turf = material("turf", "#2f9b4e", 0.9)
    floor(turf)
    # short grass, every blade a triangle
    n = 260000
    v, f = [], []
    for i in range(n):
        # thinner on the ground and bigger far away, where it's out of focus
        far = i % 4 == 0
        x, y = (random.uniform(-7, 26), random.uniform(5, 34)) if far else (random.uniform(-5, 7), random.uniform(-2.6, 7))
        if abs(y) < 0.78:
            continue
        a, h, w = random.uniform(0, TAU), random.uniform(0.06, 0.13), 0.06 if far else 0.009
        dx, dy = math.cos(a) * w, math.sin(a) * w
        bx, by = random.gauss(0, 0.03), random.gauss(0, 0.03)
        k = len(v)
        v += [(x - dx, y - dy, 0), (x + dx, y + dy, 0), (x + bx, y + by, h)]
        f.append((k, k + 1, k + 2))
    me = bpy.data.meshes.new("grass")
    me.from_pydata(v, [], f)
    blade = material("blade", "#46b85f", 0.6, sss=0.0)
    add(me, "grass", blade)
    block((30, 1.56, 0.1), 0.03, material("pitch", "#ecd6a8", 0.85), (0, 0, 0.0))
    white = material("crease", "#ffffff", 0.7)
    block((0.06, 1.5, 0.11), 0.01, white, (1.35, 0, 0))
    # stumps that light up, as in the real game
    wood = material("stump", "#f7e3bd", 0.3, coat=1)
    lit = material("bail", "#ff3b22", 0.3, coat=1)
    for y in (-0.25, 0, 0.25):
        rod(0.058, 1.62, wood, (1.95, y, 0.81), round_=0.05)
        rod(0.061, 0.16, lit, (1.95, y, 1.42), round_=0.01)
    bails = []
    for y in (-0.125, 0.125):
        b = rod(0.036, 0.25, lit, (1.95, y, 1.655), round_=0.03)
        b.rotation_euler.x = math.pi / 2
        bails.append(b)
    # the ball: leather and a seam of real stitches
    leather = material("leather", "#b3121d", 0.3, coat=0.7)
    thread = material("thread", "#fff3df", 0.7)
    b = empty("cricket ball")
    b.scale = (1.45,) * 3
    ball(0.17, leather, parent=b)
    for z in (-0.02, 0.02):
        r = math.sqrt(0.17**2 - z * z)
        ring = rounded([(math.cos(a) * r, math.sin(a) * r, z) for a in (TAU * i / 96 for i in range(96))], 0.0, 1, True)
        tube(ring, 0.0042, thread, True, b, 4)
    for i in range(56):
        a = TAU * i / 56
        t = block((0.012, 0.0075, 0.062), 0.0035, thread, (math.cos(a) * 0.171, math.sin(a) * 0.171, 0), b, 2)
        t.rotation_euler = (0.35, 0, a)
    # down the pitch, one bounce, on to the top of the middle stump
    path = []
    hop = -0.55
    for i in range(81):
        x = mix(-3.6, hop, i / 80)
        k = (x + 3.6) / (hop + 3.6)
        path.append((x, mix(0.2, 0.05, k), 0.3 + 1.25 * (1 - k**1.9)))
    for i in range(1, 61):
        k = i / 60
        x = mix(hop, 3.2, k)
        path.append((x, mix(0.05, -0.02, k), 0.3 + 2.1 * k - 0.95 * k * k))
    way = Way(path)
    past = tube(path, 0.05, material("past", "#ff4a36", 0.3, glow=0.5, alpha=0.5))
    nxt = tube(path, 0.017, material("next", "#ffffff", 0.3, glow=1.2, alpha=0.85))
    for t in (past, nxt):
        t.data.bevel_factor_mapping_start = t.data.bevel_factor_mapping_end = "SPLINE"
    mark = [rod(0.16, 0.012, material("mark", "#ffffff", 0.5, glow=1.0, alpha=0.8), (hop, 0.05, 0.058), round_=0)]
    look = camera((-1.5, -6.3, 3.5), (0.62, 0.1, 0.86), 58, (1.2, 0, 0.9), 0.6)
    hit = way.near((1.66, 0, 1.3))

    def pose(u):
        # slow in the middle, where there is something to see
        k = clamp(u / 0.62)
        d = hit * (1 - (1 - k) ** 1.7)
        back = ease((u - 0.62) / 0.14)
        p, _ = way.go(d)
        b.location = (p.x - 0.5 * back, p.y - 0.9 * back, mix(p.z, 0.3, ease(back)) + 0.25 * math.sin(math.pi * back))
        gone = ease((u - 0.86) / 0.12)
        b.location.y -= gone * 3.4
        b.location.x -= gone * 0.6
        b.rotation_euler = (1.15, 0.25, u * TAU * 3)
        fade = ease((u - 0.72) / 0.16)
        past.data.bevel_factor_start = 0
        past.data.bevel_factor_end = max(0.0001, d / way.long)
        nxt.data.bevel_factor_start = d / way.long
        nxt.data.bevel_factor_end = max(d, hit) / way.long
        socket(past.data.materials[0], "Alpha").default_value = 0.5 * (1 - fade) * ease(u / 0.06)
        socket(nxt.data.materials[0], "Alpha").default_value = 0.85 * ease((u - 0.05) / 0.12) * (1 - ease((u - 0.56) / 0.06))
        land = way.near((hop, 0.05, 0.3)) / way.long
        seen = ease((d / way.long - land + 0.004) * 40) * (1 - fade)
        mark[0].scale = (1.0 + 0.5 * seen, 1.0 + 0.5 * seen, 1)
        socket(mark[0].data.materials[0], "Alpha").default_value = 0.7 * seen
        glow = ease((u - 0.61) / 0.02) * (1 - ease((u - 0.84) / 0.1))
        socket(lit, "Emission Strength").default_value = 2.2 * glow
        for i, o in enumerate(bails):
            j = clamp((u - 0.62) / 0.24)
            up = math.sin(math.pi * j) * (0.52 + 0.12 * i)
            o.location = (1.95 + 0.22 * math.sin(math.pi * j), (-0.125, 0.125)[i] * (1 + up), 1.655 + up)
            o.rotation_euler = (math.pi / 2 + ease(j) * TAU * (1, -1)[i], ease(j) * TAU, 0)
        s = math.sin(TAU * u)
        look((-1.5 + 0.16 * s, -6.3, 3.5))

    return pose


# Noise: a field of keys. At the left they chatter, and where the drop has been they move as one wave.
def noise():
    studio(key=850, fill=420, cool="#dcd0ff", world="#f4efff", sky_=0.6)
    floor(material("case", "#8f74ee", 0.5), z=-0.75)
    nx, ny, gap = 34, 20, 0.27
    m = material("key", "#ffffff", 0.3, coat=0.5)
    info = m.node_tree.nodes.new("ShaderNodeObjectInfo")
    m.node_tree.links.new(info.outputs["Color"], socket(m, "Base Color"))
    shape = block((gap * 0.86, gap * 0.86, 3), 0.055, m, seg=5)
    keys = []
    for i in range(nx):
        for j in range(ny):
            o = bpy.data.objects.new("key", shape.data)
            bpy.context.scene.collection.objects.link(o)
            v = o.modifiers.new("round", "BEVEL")
            v.width, v.segments, v.limit_method = 0.055, 5, "NONE"
            x, y = (i - nx * 0.5) * gap + 0.3, (j - ny * 0.45) * gap
            keys.append((o, x, y, [(random.choice((2, 3, 4, 5)), random.random() * TAU, random.uniform(0.4, 1)) for _ in range(3)]))
    bpy.data.objects.remove(shape)
    drop = ball(0.44, mercury())
    low, high, sharp = linear("#5a36d6"), linear("#efe8ff"), linear("#37208f")

    def calm(x, y, u):
        return 0.34 * math.sin(x * 1.25 - TAU * 2 * u + y * 0.35) + 0.12 * math.sin(y * 1.5 + TAU * u + x * 0.3)

    look = camera((-0.9, -6.6, 5.2), (0.5, 0.15, 0.05), 54, (0.5, -0.3, 0.4), 1.0)

    def pose(u):
        dx = 0.95 + 0.5 * math.sin(TAU * u)
        dy = 0.15 + 0.3 * math.sin(TAU * u + 1.1)
        for o, x, y, bits in keys:
            edge = dx + 0.35 * math.sin(y * 0.9 + TAU * u)
            s = ease((x - edge + 0.75) / 1.5)
            c = calm(x, y, u)
            r = sum(a * math.sin(TAU * f * u + p) for f, p, a in bits) * 0.26
            z = mix(c * 0.5 + r, c, s)
            near = math.hypot(x - dx, y - dy)
            z = mix(z, min(z, calm(dx, dy, u) - 0.1), ease(1 - near / 0.75))
            o.location = (x, y, z - 1.5)
            k = clamp(z * 1.1 + 0.5)
            o.color = (*[mix(mix(a, d, k * 0.55), mix(a, b, k), s) for a, b, d in zip(low, high, linear("#8e6bff"))], 1)
        drop.location = (dx, dy, calm(dx, dy, u) + 0.3)
        w = 0.035 * math.sin(TAU * 2 * u)
        drop.scale = (1 + w, 1 + w, 0.94 - w)

    return pose


# Lanes: from above and behind a car on a road that never ends. What it sees of its lane is laid out ahead.
def lane():
    studio(key=900, fill=300, warm="#fff3df", world="#f3fbf3", sky_=0.6)
    floor(material("land", "#dfe9dc", 0.8), z=-0.02)
    road = strip("road", material("road", "#3c4148", 0.6))
    edges = [strip("edge", material("edge", "#ffffff", 0.6)) for _ in range(2)]
    dash = [strip("dash", material("dash", "#ffffff", 0.6)) for _ in range(22)]
    seen = strip("seen", material("seen", "#2fe88a", 0.3, glow=0.35, alpha=0.42))
    rails = [strip("rail", material("rail", "#3dff9a", 0.3, glow=1.2)) for _ in range(2)]
    dot = material("dot", "#eafff2", 0.3, glow=3)
    dots = [ball(0.055, dot, seg=24) for _ in range(12)]
    body, wheels = car("#ffffff", 0.95)
    leaf = [material("leaf", c, 0.65, sheen=0.4) for c in ("#8fd3a0", "#6cc389", "#b4e3b6")]
    bark = material("bark", "#c9a98a", 0.7)
    long = 15.0
    trees = []
    for i in range(34):
        side = random.choice((-1, 1))
        trees.append((tree((0, 0, 0), random.uniform(0.8, 1.7), random.choice(leaf), bark), random.uniform(0, long), side * random.uniform(1.9, 5.5)))

    def mid(s):
        k = TAU * s / long
        return 1.15 * math.sin(k) + 0.45 * math.sin(2 * k + 0.8)

    def slope(s):
        return (mid(s + 0.01) - mid(s - 0.01)) / 0.02

    look = camera((-3.7, -1.9, 2.75), (1.25, 0.12, 0.12), 40, (0.4, 0, 0.3), 0.9)
    half = 1.12

    def pose(u):
        go = long * u
        y0, a0 = mid(go), math.atan(slope(go)) * 0.8
        c, s_ = math.cos(-a0), math.sin(-a0)

        # the world turns around the car
        def at(s, off, z=0.0):
            n = math.atan(slope(s))
            x, y = s - go - math.sin(n) * off, mid(s) - y0 + math.cos(n) * off
            return (x * c - y * s_, x * s_ + y * c, z)

        run = [go - 7 + i * 0.16 for i in range(170)]
        lay(road, [at(s, half) for s in run], [at(s, -half) for s in run], 0.0)
        for o, k in zip(edges, (-1, 1)):
            lay(o, [at(s, k * half * 0.93 + 0.022) for s in run], [at(s, k * half * 0.93 - 0.022) for s in run], 0.006)
        first = math.floor((go - 6) / 1.25)
        for i, o in enumerate(dash):
            s0 = (first + i) * 1.25
            bit = [s0 + j * 0.07 for j in range(9)]
            lay(o, [at(s, 0.028) for s in bit], [at(s, -0.028) for s in bit], 0.006)
        # it keeps to the right of the middle
        keep = -half * 0.47
        ahead = [go + 0.62 + i * 0.1 for i in range(62)]
        lay(seen, [at(s, keep + 0.43) for s in ahead], [at(s, keep - 0.43) for s in ahead], 0.014)
        for o, k in zip(rails, (-1, 1)):
            lay(o, [at(s, keep + k * 0.45 + 0.02) for s in ahead], [at(s, keep + k * 0.45 - 0.02) for s in ahead], 0.02)
        for i, o in enumerate(dots):
            k = (i // 2 + (u * 15) % 1) / 6
            o.location = at(go + 0.62 + 6.1 * k, keep + (-1, 1)[i % 2] * 0.45, 0.04)
            o.scale = (ease(min(k, 1 - k) * 6),) * 3
        for g, s, off in trees:
            d = (s - go + 5) % long - 5 + go
            g.location = at(d, off)
            edge = clamp((d - go + 5) / 1.2) * clamp((go + 10 - d) / 1.2)
            g.scale = (ease(edge) * 1.25,) * 3
        p, q = at(go, keep), at(go + 0.3, keep)
        body.location = p
        body.rotation_euler = (0.02 * math.sin(TAU * 2 * u), 0, math.atan2(q[1] - p[1], q[0] - p[0]))
        for w in wheels:
            w.rotation_euler.y = TAU * 12 * u

    return pose


# Simulator: two networks learning on a small island. One keeps to its line, the other wanders.
def simulator():
    studio(key=1000, fill=380, world="#effffd", sky_=0.6)
    floor(material("sea", "#c9f0ea", 0.35))

    def ring(a, out=0.0, n=3.2):
        r = 1 + 0.17 * math.cos(2 * a + 0.7) + 0.1 * math.sin(3 * a)
        return (math.cos(a) * (2.25 * r + out) + 0.5, math.sin(a) * (1.5 * r + out) + 0.1)

    def loop(out, k=240):
        return [ring(TAU * i / k, out) for i in range(k)]

    land = plate(loop(0.95), 0.34, 0.14, material("land", "#1fbfae", 0.5, coat=0.3))
    land.location.z = 0.0
    way = Way(loop(0), True)

    def band(w, mat, z, cut=None):
        o = strip("band", mat)
        k = 480
        pts = [way.go(way.long * i / k) for i in range(k + 1)]
        l = [(p.x - d.y * w, p.y + d.x * w) for p, d in pts]
        r = [(p.x + d.y * w, p.y - d.x * w) for p, d in pts]
        lay(o, l, r, z)
        return o

    band(0.47, material("kerb", "#ffffff", 0.5), 0.176)
    # red blocks on the kerb
    red = material("red", "#ff4136", 0.5)
    k = 66
    for i in range(0, k, 2):
        o = strip("red", red)
        pts = [way.go(way.long * (i + j / 4) / k) for j in range(5)]
        lay(o, [(p.x - d.y * 0.471, p.y + d.x * 0.471) for p, d in pts], [(p.x + d.y * 0.471, p.y - d.x * 0.471) for p, d in pts], 0.178)
    band(0.39, material("road", "#323a44", 0.55), 0.181)
    leaf = [material("leaf", c, 0.6, sheen=0.4) for c in ("#0e8f84", "#8ff0dd", "#f7fffd")]
    bark = material("bark", "#f0d9bd", 0.7)
    for i in range(16):
        a = random.uniform(0, TAU)
        x, y = ring(a, random.choice((0.72, 0.74, -0.8, -0.95)))
        tree((x, y, 0.16), random.uniform(0.6, 0.95), random.choice(leaf), bark)
    # the gate they start from
    p, d = way.go(way.long * 0.03)
    gate = empty("gate")
    white = material("gate", "#ffffff", 0.35, coat=0.5)
    for s in (-0.6, 0.6):
        rod(0.045, 0.95, white, (0, s, 0.6), gate)
    block((0.1, 1.34, 0.24), 0.045, white, (0, 0, 1.05), gate)
    ink = material("ink", "#16191d", 0.4)
    for i in range(10):
        for j in range(2):
            if (i + j) % 2:
                block((0.104, 0.118, 0.084), 0.004, ink, (0, -0.53 + i * 0.118, 1.008 + j * 0.084), gate, 1)
    gate.location = (p.x, p.y, 0)
    gate.rotation_euler.z = math.atan2(d.y, d.x)
    good, gw = car("#ffc928", 0.62)
    weak, ww = car("#ff7fb6", 0.62)
    trails = [strip("trail", material("trail", c, 0.4, glow=1.2, alpha=0.85)) for c in ("#ffd84a", "#ff9cc8")]
    look = camera((0.35, -8.0, 7.6), (0.62, 0.0, 0.1), 60, (0.5, -0.6, 0.3), 0.9)

    def pose(u):
        for g, ws, trail, start, wild, lag in ((good, gw, trails[0], 0.0, 0.0, 0.02), (weak, ww, trails[1], 0.44, 0.17, -0.03)):

            def spot(v):
                d = way.long * (v + start + lag * math.sin(TAU * v))
                p, _ = way.go(d)
                h = way.turned(d)
                off = wild * math.sin(TAU * 7 * v) + wild * 0.4 * math.sin(TAU * 4 * v)
                return p.x - math.sin(h) * off, p.y + math.cos(h) * off

            x, y = spot(u)
            a, b = spot(u - 0.006), spot(u + 0.006)
            g.location = (x, y, 0.182)
            g.rotation_euler.z = math.atan2(b[1] - a[1], b[0] - a[0])
            for w in ws:
                w.rotation_euler.y = TAU * 16 * u
            tail = [spot(u - 0.012 - i * 0.0035) for i in range(56)]
            l, r = [], []
            for i, q in enumerate(tail):
                n = tail[min(i + 1, 55)] if i < 55 else tail[i]
                m = tail[i - 1] if i else tail[0]
                t = math.atan2(n[1] - m[1], n[0] - m[0])
                w = 0.05 * (1 - i / 55)
                l.append((q[0] - math.sin(t) * w, q[1] + math.cos(t) * w))
                r.append((q[0] + math.sin(t) * w, q[1] - math.cos(t) * w))
            lay(trail, l, r, 0.187)
        s = math.sin(TAU * u)
        look((0.35 + 0.5 * s, -8.0, 7.6 + 0.12 * math.cos(TAU * u)))

    return pose


# Smart home: an evening corner. The small box gets told three ways, and the lamp answers.
def home():
    air = sky("#8ea2d8", 0.32)
    moon = light((-6, -4, 6), (0.5, 0, 0.6), 3.5, 240, "#a9bdff")
    wall = material("wall", "#f0dfcc", 0.85)
    table = material("table", "#f6ead9", 0.4, coat=0.2)
    floor(table)
    back = floor(wall)
    back.rotation_euler.x = math.pi / 2
    back.location.y = 2.3
    # a mushroom lamp in milk glass
    glass = material("shade", "#ffd9a0", 0.25, sss=0.4, coat=0.6)
    body = material("lamp", "#ff7a45", 0.25, coat=1)
    at = (1.0, 0.75, 0)
    lathe([(0, 0), (0.44, 0), (0.47, 0.03), (0.46, 0.07), (0.3, 0.13), (0.19, 0.3), (0.155, 0.6), (0.16, 0.95), (0.2, 1.12)], body, at)
    dome = [(0.98 * math.sin(a), 1.1 + 0.66 * math.cos(a)) for a in (math.pi * (1 - i / 40) * 0.56 for i in range(41))]
    lathe([(0.2, 1.08), (0.82, 1.0), *[(r, z) for r, z in dome if z > 0.98]], glass, at)
    bulb = light((1.0, 0.75, 0.94), (1.0, 0.75, 0), 1.1, 0, "#ffb765")
    glowb = bpy.data.lights.new("glow", "POINT")
    glowb.shadow_soft_size = 0.5
    glowb.color = linear("#ffb765")
    g = add(glowb, "glow")
    g.location = (1.0, 1.55, 2.0)
    # the controller: a box with a screen, and the switch on it
    white = material("box", "#fbfbfa", 0.35, coat=0.3)
    ink = material("screen", "#101218", 0.12, coat=1)
    b = empty("box")
    block((0.84, 0.84, 0.3), 0.1, white, (0, 0, 0.15), b)
    block((0.66, 0.5, 0.02), 0.05, ink, (0, 0.06, 0.3), b, 5)
    for x in (-0.2, 0, 0.2):
        rod(0.055, 0.03, material("button", "#ff7a45", 0.35), (x, -0.3, 0.305), b, 0.012)
    pill = material("pill", "#3b4152", 0.3, glow=0.6)
    p = block((0.38, 0.2, 0.02), 0.0095, pill, (0, 0.06, 0.31), b, 4)
    p = plate(rounded([(-0.2, -0.105), (0.2, -0.105), (0.2, 0.105), (-0.2, 0.105)], 0.104, shut=True), 0.016, 0.004, pill, b)
    p.location = (0, 0.06, 0.318)
    knob = rod(0.078, 0.03, material("knob", "#ffffff", 0.3, glow=1.0), (0, 0.06, 0.33), b, 0.01)
    b.location = (-0.35, -0.75, 0)
    b.rotation_euler.z = 0.3
    # the tag you tap, and its rings
    tag = rod(0.27, 0.035, material("tag", "#ffffff", 0.4), (1.2, -0.85, 0.018), round_=0.014)
    rod(0.1, 0.042, body, (1.2, -0.85, 0.021), round_=0.01)
    rings = []
    for i in range(3):
        c = [(math.cos(TAU * k / 90), math.sin(TAU * k / 90), 0) for k in range(90)]
        t = tube(c, 0.011, material("ring", "#ff8a50", 0.4, glow=1.4, alpha=0), True)
        t.location = (1.2, -0.85, 0.03)
        rings.append(t)
    # something that grows
    pot = material("pot", "#dfe3ee", 0.5)
    lathe([(0, 0), (0.24, 0), (0.28, 0.03), (0.34, 0.45), (0.33, 0.48), (0.28, 0.46), (0, 0.42)], pot, (2.45, 0.9, 0))
    leaf = material("leaf", "#5f9a78", 0.45, sss=0.1)
    for i in range(11):
        a = i * 2.4
        e = ball(0.3, leaf, (2.45 + 0.16 * math.cos(a), 0.9 + 0.16 * math.sin(a), 0.72 + 0.05 * i), seg=32)
        e.scale = (0.16, 0.42, 1.05)
        e.rotation_euler = (0.55 - 0.03 * i, 0, a - math.pi / 2)
    look = camera((-0.5, -7.2, 2.9), (0.55, 0.2, 0.78), 50, (0.7, 0, 0.7), 1.0)
    cold, hot = linear("#3b4152"), linear("#ff8a3c")

    def pose(u):
        # off, a tap, on, a tap, off
        on = ease((u - 0.2) / 0.1) - ease((u - 0.74) / 0.12)
        bulb.data.energy = 62 * on
        glowb.energy = 105 * on
        socket(glass, "Emission Strength").default_value = 1.05 * on
        socket(glass, "Emission Color").default_value = (*linear("#ffb15c"), 1)
        socket(pill, "Base Color").default_value = socket(pill, "Emission Color").default_value = (*[mix(a, c, on) for a, c in zip(cold, hot)], 1)
        socket(pill, "Emission Strength").default_value = 0.5 + 1.2 * on
        knob.location.x = mix(-0.095, 0.095, on)
        air.inputs[1].default_value = mix(0.95, 0.4, on)
        for k, t in enumerate(rings):
            v = max((u - 0.1 - k * 0.035) / 0.2, 0) if u < 0.5 else max((u - 0.64 - k * 0.035) / 0.2, 0)
            v = clamp(v)
            t.scale = (0.28 + 0.5 * v,) * 2 + (1,)
            socket(t.data.materials[0], "Alpha").default_value = math.sin(math.pi * v) * 0.9
        s = math.sin(TAU * u)
        look((-0.5 + 0.1 * s, -7.2, 2.9))

    return pose


# Electric ATV: the board that runs the lights and the alarms. A signal leaves the chip, and a key lights up.
def atv():
    studio(key=900, fill=420, world="#fff3ea", sky_=0.55)
    floor(material("board", "#ff7b22", 0.55))
    ink = material("ink", "#17171a", 0.38, coat=0.3)
    gold = material("gold", "#ffd9a8", 0.28, metal=0.55)
    block((1.3, 1.3, 0.24), 0.05, ink, (-1.15, 0.25, 0.16))
    rod(0.06, 0.245, material("dot", "#ff7b22", 0.5), (-1.58, 0.68, 0.163), round_=0.005)
    for i in range(7):
        for s in (-1, 1):
            block((0.09, 0.34, 0.07), 0.025, gold, (-1.15 + (i - 3) * 0.17, 0.25 + s * 0.72, 0.06), seg=3)
            block((0.34, 0.09, 0.07), 0.025, gold, (-1.15 + s * 0.72, 0.25 + (i - 3) * 0.17, 0.06), seg=3)
    spots = [(1.0, 1.25), (2.4, 1.25), (1.0, -0.55), (2.4, -0.55)]
    lines = [
        [(-0.3, 0.59), (0.05, 0.59), (0.55, 1.25), (1.0, 1.25)],
        [(-0.3, 0.42), (1.5, 0.42), (2.4, 0.66), (2.4, 1.25)],
        [(-0.3, 0.08), (0.05, 0.08), (0.5, -0.55), (1.0, -0.55)],
        [(-0.3, 0.25), (1.5, 0.25), (2.4, 0.05), (2.4, -0.55)],
    ]
    ways = []
    for l in lines:
        p = rounded(l, 0.28)
        t = tube(p, 0.045, gold)
        t.location.z = 0.03
        ways.append(Way(p))
    hues = ["#fff0b8", "#ffd21f", "#ff3a2a", "#4dff9a"]
    keys = []
    for (x, y), hue in zip(spots, hues):
        block((1.12, 1.12, 0.16), 0.075, ink, (x, y, 0.08))
        cap = empty("cap")
        m = material("cap", "#2a2a2f", 0.3, coat=0.6)
        block((0.92, 0.92, 0.34), 0.13, m, (0, 0, 0.32), cap, 10)
        sign = material("sign", hue, 0.35, glow=0.25)
        keys.append((cap, m, sign, hue))
        cap.location = (x, y, 0)
    top = 0.497

    def draw(cap, sign, points, r=0.034, shut=False):
        t = tube(points, r, sign, shut, cap, 5)
        t.location.z = top
        t.scale.z = 0.35

    arc = lambda r, a0, a1, cx=0, cy=0, n=24: [(cx + r * math.cos(mix(a0, a1, i / n)), cy + r * math.sin(mix(a0, a1, i / n)), 0) for i in range(n + 1)]
    c, _, s, _ = keys[0]  # headlight
    draw(c, s, [*arc(0.17, -math.pi / 2, math.pi / 2, 0.03)], shut=True)
    for k in (-0.13, 0, 0.13):
        draw(c, s, [(-0.07, k, 0), (-0.25, k * 1.25, 0)])
    c, _, s, _ = keys[1]  # power
    draw(c, s, [(0.06, 0.25, 0), (-0.13, -0.03, 0), (0.12, 0.02, 0), (-0.06, -0.26, 0)])
    c, _, s, _ = keys[2]  # alarm
    draw(c, s, rounded([(0, 0.24, 0), (0.25, -0.19, 0), (-0.25, -0.19, 0)], 0.06, shut=True), shut=True)
    draw(c, s, [(0, 0.08, 0), (0, -0.03, 0)])
    draw(c, s, [(0, -0.105, 0), (0, -0.11, 0)])
    c, _, s, _ = keys[3]  # the way it turns
    draw(c, s, [(-0.24, 0, 0), (0.22, 0, 0)])
    draw(c, s, [(0.06, 0.17, 0), (0.23, 0, 0), (0.06, -0.17, 0)])
    spark = material("spark", "#ffffff", 0.3, glow=9)
    sparks = [ball(0.075, spark, seg=24) for _ in range(4)]
    look = camera((-1.0, -7.0, 6.6), (0.75, 0.3, 0.1), 56, (1.2, 0.0, 0.4), 0.9)
    order = [0, 3, 1, 2]
    dark = linear("#2a2a2f")

    def pose(u):
        for k, i in enumerate(order):
            v = (u - k / 4) % 1  # since this one's turn began
            cap, m, sign, hue = keys[i]
            go = ease(v / 0.13)
            p, _ = ways[i].go(mix(0, ways[i].long - 0.45, go))
            sparks[i].location = (p.x, p.y, 0.09)
            sparks[i].scale = (math.sin(math.pi * clamp(v / 0.14)) ** 0.5 if v < 0.14 else 0,) * 3
            on = ease((v - 0.11) / 0.045) * (1 - ease((v - 0.36) / 0.16))
            press = math.sin(math.pi * clamp((v - 0.11) / 0.12)) * 0.1
            cap.location.z = -press
            col = linear(hue)
            socket(m, "Base Color").default_value = (*[mix(a, b, on) for a, b in zip(dark, col)], 1)
            socket(m, "Emission Color").default_value = (*col, 1)
            socket(m, "Emission Strength").default_value = on * 1.5
            ic = [mix(b, a * 0.4, on) for a, b in zip(dark, col)]
            socket(sign, "Base Color").default_value = socket(sign, "Emission Color").default_value = (*ic, 1)
            socket(sign, "Emission Strength").default_value = mix(0.7, 0, on)
        s = math.sin(TAU * u)
        look((-1.0 + 0.14 * s, -7.0, 6.6))

    return pose


SETS = {"haee": haee, "cricket": cricket, "noise": noise, "lane": lane, "cnn-sim": simulator, "m5": home, "atv": atv}
# how far each picture is moved right and up (negative), so that what happens is clear of the fade
SHIFT = {"haee": (-0.05, -0.03), "cricket": (-0.06, -0.06), "noise": (0, 0), "lane": (-0.07, -0.11), "cnn-sim": (-0.1, -0.06), "m5": (-0.06, -0.11), "atv": (-0.05, -0.06)}
