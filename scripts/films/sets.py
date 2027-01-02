"""The sets, one for each paper and each patent. Each function builds one and returns pose(u). The subject stands in the right two thirds:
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


# Cricket: the same player in the three formats, a pitch each. Test and one-day are played; the third, T20, is
# predicted first and then goes just that way.
def cricket():
    studio(key=1000, fill=420, world="#f2fff4", sky_=0.6)
    floor(material("turf", "#2f9b4e", 0.9))
    rows = (2.3, 0.0, -2.3)
    wide = 0.62
    # short grass, every blade a triangle
    v, f = [], []
    for i in range(340000):
        # thinner on the ground and bigger far away, where it's out of focus
        far = i % 4 == 0
        x, y = (random.uniform(-9, 30), random.uniform(6, 38)) if far else (random.uniform(-6, 7), random.uniform(-7, 8))
        if any(abs(y - r) < wide + 0.02 for r in rows):
            continue
        a, h, w = random.uniform(0, TAU), random.uniform(0.06, 0.13), 0.06 if far else 0.01
        dx, dy = math.cos(a) * w, math.sin(a) * w
        bx, by = random.gauss(0, 0.03), random.gauss(0, 0.03)
        k = len(v)
        v += [(x - dx, y - dy, 0), (x + dx, y + dy, 0), (x + bx, y + by, h)]
        f.append((k, k + 1, k + 2))
    me = bpy.data.meshes.new("grass")
    me.from_pydata(v, [], f)
    add(me, "grass", material("blade", "#46b85f", 0.6))
    white = material("crease", "#ffffff", 0.7)
    wood = material("stump", "#f7e3bd", 0.3, coat=1)

    def pitch(y, name, hue, leather, stump, high):
        block((30, wide * 2, 0.1), 0.03, material("pitch", "#ecd6a8", 0.85), (0, y, 0))
        block((0.06, wide * 2 - 0.06, 0.11), 0.01, white, (1.35, y, 0))
        words(name, 0.74, material("paint", hue, 0.8), (0.0, y - 0.5, 0.052))
        lit = material("bail", hue, 0.3, coat=1)
        for s in (-0.22, 0, 0.22):
            rod(0.056, 1.5, stump, (1.95, y + s, 0.75), round_=0.05)
            rod(0.059, 0.17, lit, (1.95, y + s, 1.3), round_=0.01)
        bails = []
        for s in (-0.11, 0.11):
            b = rod(0.036, 0.23, lit, (1.95, y + s, 1.535), round_=0.03)
            b.rotation_euler.x = math.pi / 2
            bails.append(b)
        # the ball: leather and a seam of real stitches
        skin = material("leather", leather, 0.3, coat=0.7)
        thread = material("thread", "#fff3df" if leather != "#ffffff" else "#c9ced6", 0.7)
        b = empty("cricket ball")
        b.scale = (1.4,) * 3
        ball(0.17, skin, parent=b)
        for z in (-0.02, 0.02):
            r = math.sqrt(0.17**2 - z * z)
            tube([(math.cos(a) * r, math.sin(a) * r, z) for a in (TAU * i / 96 for i in range(96))], 0.0042, thread, True, b, 4)
        for i in range(56):
            a = TAU * i / 56
            s = block((0.012, 0.0075, 0.062), 0.0035, thread, (math.cos(a) * 0.171, math.sin(a) * 0.171, 0), b, 2)
            s.rotation_euler = (0.35, 0, a)
        # down the pitch, one bounce, on to the stumps
        hop = -0.75
        path = [(mix(-4.6, hop, k), y, 0.29 + high * (1 - k**1.9)) for k in (i / 80 for i in range(81))]
        path += [(mix(hop, 1.72, k), y, 0.29 + high * (1.55 * k - 0.62 * k * k)) for k in (i / 60 for i in range(1, 61))]
        way = Way(path)
        past = tube(path, 0.05, material("past", hue, 0.3, glow=0.6, alpha=0.6))
        nxt = tube(path, 0.02, material("next", "#ffffff", 0.3, glow=1.4, alpha=0.9))
        for o in (past, nxt):
            o.data.bevel_factor_mapping_start = o.data.bevel_factor_mapping_end = "SPLINE"
        mark = rod(0.16, 0.012, material("mark", "#ffffff", 0.5, glow=1.0, alpha=0.8), (hop, y, 0.058), round_=0)
        red = linear(hue)

        def play(u, start, long, guess=0.0):
            """`start` and `long` are when its ball is thrown and how long it flies; `guess` when its path is drawn."""
            k = clamp((u - start) / long)
            d = way.long * (1 - (1 - k) ** 1.5)
            after = u - start - long
            back = ease(after / 0.1)
            gone = ease((u - 0.88) / 0.1)
            p, _ = way.go(d)
            b.location = (p.x - 0.45 * back, y - 0.34 * back, mix(p.z, 0.29, ease(back)) + 0.2 * math.sin(math.pi * back))
            b.scale = (1.4 * (1 - gone) * ease(k * 40),) * 3
            b.rotation_euler = (1.15, 0.25, k * TAU * 2.5)
            fade = 1 - ease((u - 0.84) / 0.1)
            at = d / way.long
            past.data.bevel_factor_end = max(0.0001, at)
            socket(past.data.materials[0], "Alpha").default_value = 0.6 * fade
            past.hide_render = k <= 0 or fade <= 0
            nxt.data.bevel_factor_start = min(at, 0.999)
            nxt.data.bevel_factor_end = max(at, ease((u - guess) / 0.14)) if guess else at
            nxt.hide_render = not guess or u <= guess or at > 0.99
            land = ease((at - way.near((hop, y, 0.29)) / way.long) * 30) * fade
            mark.scale = (land, land, 1)
            mark.hide_render = land <= 0
            # the stumps light up and the bails jump, then everything is put back
            hit = ease(after / 0.02) * (1 - ease((u - 0.86) / 0.08))
            tint(lit, blend(red, (1, 1, 1), 0.25 * hit), 0.1 + 2.2 * hit)
            # and they fall to the ground
            t = clamp(after / 0.15) if u < 0.915 else 0
            for i, o in enumerate(bails):
                s = (-1, 1)[i]
                o.location = (1.95 + 1.1 * t, y + s * (0.11 + 0.22 * t), 1.535 + 2.5 * t - 3.94 * t * t)
                o.rotation_euler = (math.pi / 2 + s * TAU * t, math.pi * t, 0)
                o.scale = (1 - ease((u - 0.86) / 0.05) + ease((u - 0.92) / 0.06),) * 3

        return play

    test = pitch(rows[0], "Test", "#e5281c", "#b3121d", wood, 0.82)
    day = pitch(rows[1], "ODI", "#1f6bff", "#ffffff", material("blue", "#2f7bff", 0.3, coat=1), 0.94)
    t20 = pitch(rows[2], "T20", "#ff2e93", "#ffffff", material("pink", "#ff4fa3", 0.3, coat=1), 1.08)
    look = camera((-3.6, -9.4, 6.5), (0.35, -0.2, 0.5), 47, (1.2, -1.2, 0.8), 0.9)

    def pose(u):
        test(u, 0.02, 0.26)
        day(u, 0.16, 0.22)
        t20(u, 0.56, 0.16, 0.4)
        s = math.sin(TAU * u)
        look((-3.6 + 0.16 * s, -9.4, 6.5))

    return pose


# HAEE's patent: the whole subway. Three questions on the board, a train for each. The supervisor sends the easy
# ones straight to the answer; the hard one stops to search, to read and to write, and one overtakes it.
def subway():
    studio(key=950, fill=420, world="#fffaf0", sky_=0.95)
    floor(material("table", "#f6e6c4", 0.6))
    ends = (-4.55, 4.75)
    gate = -2.75
    red = rounded([(ends[0], 0.17), (gate + 0.3, 0.17), (gate + 1.3, 1.1), (3.1, 1.1), (4.05, 0.17), (ends[1], 0.17)], 0.5)
    blue = rounded([(ends[0], -0.17), (gate + 0.3, -0.17), (gate + 1.3, -1.1), (3.1, -1.1), (4.05, -0.17), (ends[1], -0.17)], 0.5)
    RED, BLUE, INK = "#f2361c", "#1a56ea", "#141518"
    for way, colour in ((red, RED), (blue, BLUE)):
        tube(way, 0.155, material("line", colour, 0.22, coat=1)).location.z = 0.1
    red, blue = Way(red), Way(blue)
    white = material("white", "#ffffff", 0.3, coat=0.6)
    ink = material("ink", INK, 0.35, coat=0.4)
    say = material("say", INK, 0.6)
    for x in ends:
        block((0.44, 0.96, 0.34), 0.16, ink, (x, 0, 0.17))
        block((0.25, 0.77, 0.36), 0.11, white, (x, 0, 0.18))
    words("Ask", 0.42, say, (ends[0], -0.95, 0.004), align="CENTER")
    words("Answer", 0.42, say, (ends[1] - 0.1, -0.95, 0.004), align="CENTER")
    # the supervisor: a gate over both lines, with a light for each
    for y in (-0.62, 0.62):
        block((0.3, 0.26, 1.0), 0.1, ink, (gate, y, 0.5))
    block((0.34, 1.5, 0.34), 0.14, ink, (gate, 0, 1.1))
    signs = []
    for y, hue in ((0.3, RED), (-0.3, BLUE)):
        m = material("sign", hue, 0.25, glow=0)
        ball(0.125, m, (gate - 0.02, y, 1.24), seg=48)
        signs.append((m, linear(hue)))
    words("Supervisor", 0.42, say, (gate, -1.3, 0.004), align="CENTER")

    # its stops, each with its tool
    stops = (-0.75, 0.95, 2.65)
    tools, lamps = [], []
    for x, name in zip(stops, ("Search", "Read", "Write")):
        rod(0.27, 0.1, ink, (x, -1.1, 0.235), round_=0.04)
        m = material("stop", "#ffffff", 0.3)
        rod(0.185, 0.12, m, (x, -1.1, 0.24), round_=0.03)
        lamps.append(m)
        words(name, 0.42, say, (x, -2.62, 0.004), align="CENTER")
        g = empty("tool")
        g.location = (x, -1.95, 0)
        tools.append(g)
    yellow = material("yellow", "#ffc21a", 0.3, coat=0.8)
    sky_blue = material("glass", "#bfe0ff", 0.06, coat=1)
    search, read, write = tools
    ring = [(0.19 * math.cos(a), 0, 0.5 + 0.19 * math.sin(a)) for a in (TAU * i / 48 for i in range(48))]
    tube(ring, 0.045, ink, True, search)
    glass = rod(0.17, 0.03, sky_blue, (0, 0, 0.5), search, 0.01)
    glass.rotation_euler.x = math.pi / 2
    tube([(-0.13, 0, 0.35), (-0.3, 0, 0.1)], 0.06, yellow, False, search)
    for s in (-1, 1):
        for w, d, h, m, z in ((0.34, 0.44, 0.05, material("cover", BLUE, 0.35, coat=0.5), 0.17), (0.3, 0.39, 0.07, white, 0.215)):
            p = block((w, h, d), 0.02, m, (s * w * 0.5, -(z - 0.17), 0.3), read, 5)
            p.rotation_euler = (-0.35, 0, s * 0.35)
    pen = empty("pencil", write)
    rod(0.07, 0.46, yellow, (0, 0, 0.42), pen, 0.012, 6)
    rod(0.072, 0.09, material("rubber", "#ff7f9a", 0.6), (0, 0, 0.69), pen, 0.02, 24)
    lathe([(0.0, 0.03), (0.022, 0.08)], ink, parent=pen, seg=24)
    lathe([(0.022, 0.08), (0.07, 0.19)], material("wood", "#f3d9ae", 0.6), parent=pen, seg=24)
    pen.rotation_euler = (-0.25, 0.4, 0)

    def train(hue, n):
        cars = []
        band = material("band", hue, 0.3, coat=0.6)
        for i in range(n):
            g = empty("train")
            block((0.52, 0.36, 0.34), 0.14, white, (0, 0, 0.46), g, 10)
            block((0.36, 0.368, 0.11), 0.045, ink, (0, 0, 0.52), g, 6)
            block((0.47, 0.366, 0.05), 0.02, band, (0, 0, 0.38), g, 4)
            cars.append(g)
        return cars

    # the board: what was asked, and where it is
    board = empty("board")
    board.location = (1.5, 2.35, 0)
    board.rotation_euler.x = math.radians(68)
    block((6.5, 2.36, 0.24), 0.11, ink, (0, 1.3, -0.16), board)
    for x in (-2.4, 2.4):
        block((0.2, 0.5, 0.14), 0.05, ink, (x, 0.1, -0.2), board)
    row = material("row", "#26282e", 0.55)
    pale = material("pale", "#ffffff", 0.5, glow=0.75)
    lit = material("lit", "#ffc21a", 0.5, glow=1.3)
    dim = material("dim", "#8d929c", 0.5, glow=0.35)
    hard = (("Asked", 0), ("Local", 0), ("Searching", 0), ("Reading", 0), ("Writing", 0), ("Answered", 1))
    easy = (("Asked", 0), ("Express", 0), ("Answered", 1))
    asked = (("How much does it weigh?", RED, easy), ("What do buyers dislike?", BLUE, hard), ("Is it waterproof?", RED, easy))
    flaps = []
    for i, (q, hue, says) in enumerate(asked):
        y = 2.0 - i * 0.7
        block((6.14, 0.6, 0.05), 0.02, row, (0, y, -0.03), board, 4)
        rod(0.19, 0.04, material("badge", hue, 0.35, glow=0.4), (-2.76, y, 0.0), board, 0.01)
        words("L" if hue == BLUE else "E", 0.29, pale, (-2.76, y - 0.1, 0.022), board, "CENTER")
        words(q, 0.34, pale, (-2.42, y - 0.115, 0.005), board)
        g = empty("flap", board)
        g.location = (2.92, y, 0.005)
        flaps.append((g, [words(s, 0.34, dim if done else lit, (0, -0.115, 0), g, "RIGHT") for s, done in says]))

    # a tick that jumps up at the answer, and a question mark at the start
    def bubble(x, text, hue):
        g = empty("bubble")
        g.location = (x, 0.1, 0.42)
        face = empty("face", g)
        face.location = (0, 0, 0.62)
        face.rotation_euler.x = math.radians(58)
        rod(0.4, 0.16, material("bubble", hue, 0.3, coat=0.8), (0, 0, 0), face, 0.07)
        if text:
            words(text, 0.56, pale, (0, -0.2, 0.09), face, "CENTER", 0.02)
        else:
            tube(rounded([(-0.17, 0.0, 0.1), (-0.05, -0.13, 0.1), (0.19, 0.15, 0.1)], 0.02), 0.045, pale, False, face)
        return g

    ask, answer = bubble(ends[0], "?", INK), bubble(ends[1], "", "#17b26a")

    gap = 0.56
    go = gate - ends[0] - 0.35
    far = red.long + gap * 1.2
    stop = [blue.near((x, -1.1)) + gap for x in stops]
    end = blue.long + gap * 2.2
    # when each one leaves, and its journey: seconds since then, how far its first car is, what the board says
    fast = ((0.3, 0), (1.1, go), (1.45, go), (3.1, far))
    slow = ((0.3, 0), (1.1, go), (1.45, go), (2.6, stop[0]), (3.3, stop[0]), (4.1, stop[1]), (4.8, stop[1]), (5.6, stop[2]), (6.3, stop[2]), (7.6, end))
    fast_says, slow_says = (0, 1.3, 2.7), (0, 1.3, 2.3, 3.8, 5.3, 7.1)
    SECONDS = 10
    plan = ((0.0, red, fast, fast_says, train(RED, 2), 0), (1.9, blue, slow, slow_says, train(BLUE, 3), 1), (5.1, red, fast, fast_says, train(RED, 2), 0))
    look = camera((-1.3, -10.6, 8.6), (0.0, 0.32, 0.3), 45, (0.9, -0.9, 0.3), 1.4)

    def pop(t, long=0.9):
        """Jumps up, a little too far, and goes."""
        if t < 0 or t > long:
            return 0
        a = clamp(t / 0.28)
        return (1 + 2.2 * (a - 1) ** 3 + 1.2 * (a - 1) ** 2) * (1 - ease((t - long + 0.2) / 0.2))

    def pose(u):
        now = u * SECONDS
        up = done = 0
        glow = [0, 0]
        for (left, way, ride, says, cars, line), (flap, texts) in zip(plan, flaps):
            t = (now - left) % SECONDS
            i = max([k for k, (s, _) in enumerate(ride) if s <= t], default=0)
            (s0, d0), (s1, d1) = ride[i], ride[min(i + 1, len(ride) - 1)]
            k = clamp((t - s0) / (s1 - s0)) if s1 > s0 else 0
            d = mix(d0, d1, ease(k))
            for c, g in enumerate(cars):
                s = d - c * gap
                p, _ = way.go(clamp(s, 0, way.long))
                g.location = (p.x, p.y, 0)
                g.rotation_euler.z = way.turned(clamp(s, 0.21, way.long - 0.21), 0.2)
                size = ease((s - 0.02) / 0.4) * ease((way.long - s) / 0.4)
                g.scale = (size,) * 3
                for o in g.children:
                    o.hide_render = size <= 0.001
            up = max(up, pop(t))
            done = max(done, pop(t - says[-1], 1.3))
            glow[line] = max(glow[line], ease((t - 1.15) / 0.2) * (1 - ease((t - 2.2) / 0.5)))
            # its flap turns over
            j = max(k for k, s in enumerate(says) if s <= t)
            turn = clamp((t - says[j]) / 0.3)
            shown = j if turn > 0.5 else (j - 1) % len(says)
            flap.rotation_euler.x = math.pi * (0.5 - abs(turn - 0.5)) * (1 if turn < 0.5 else -1)
            for k, o in enumerate(texts):
                o.hide_render = k != shown
        for g, size in ((ask, up), (answer, done)):
            g.scale = (size,) * 3
            for o in g.children_recursive:
                o.hide_render = size <= 0.001
        for (m, hue), on in zip(signs, glow):
            tint(m, blend([c * 0.3 for c in hue], hue, on), 5 * on)
        t = (now - plan[1][0]) % SECONDS
        for k, (m, g) in enumerate(zip(lamps, tools)):
            since = t - slow[3 + 2 * k][0] + 0.25
            on = ease(since / 0.2) * (1 - ease((since - 0.95) / 0.25))
            tint(m, blend((1, 1, 1), linear("#ffc21a"), on), 1.6 * on)
            hop = clamp(since / 0.95)
            g.location.z = 0.3 * abs(math.sin(TAU * hop)) * (1 - hop * 0.5)
            g.rotation_euler.z = 0.35 * math.sin(TAU * hop) * on
            g.scale = (1 + 0.22 * on,) * 3
        s = math.sin(TAU * u)
        look((-1.3 + 0.18 * s, -10.6, 8.6))

    return pose


# The steering patent: a racing wheel that a motor turns with a belt. Two hands take it, the belt winds itself
# back into the motor, and the colours turn over. Then they let go.
def steering():
    sky_light = studio(warm="#fffdf8", key=900, fill=420, world="#fff6dc", sky_=1.0)
    SUN, INK = linear("#ffc400"), linear("#15120a")
    ground = material("ground", "#ffc400", 0.75)
    floor(ground)
    dark = material("dark", "#15120a", 0.32, coat=0.5)
    grip = material("grip", "#15120a", 0.5)
    white = material("white", "#ffffff", 0.35, coat=0.5)
    screen = material("screen", "#ffc400", 0.3, glow=0.25)
    road = material("road", "#15120a", 0.5)
    hole = material("hole", "#ffc400", 0.5)

    rig = empty("rig")
    rig.location = (0, 0, 2.25)
    rig.rotation_euler.x = math.radians(56)
    wheel = empty("wheel", rig)
    wheel.location.z = 0.45
    # round, with a flat bottom like a racing wheel
    R = 1.84
    flat = lambda y: math.log(math.exp(9 * y) + math.exp(9 * -1.42)) / 9
    outline = [(R * math.cos(a), flat(R * math.sin(a)), 0) for a in (TAU * i / 160 for i in range(160))]
    tube(outline, 0.185, grip, True, wheel, 12)
    for s in (-1, 1):
        arc = [(s * R * math.cos(a), R * math.sin(a), 0) for a in (mix(-0.24, 0.24, i / 24) for i in range(25))]
        tube(arc, 0.196, white, False, wheel, 12)
        tube([(s * 0.7, 0, -0.05), (s * (R - 0.1), 0, 0)], 0.12, dark, False, wheel)
        tube([(s * 0.42, -0.4, -0.05), (s * 0.66, -1.36, 0)], 0.11, dark, False, wheel)
    block((2.0, 1.2, 0.34), 0.16, dark, (0, 0, 0.05), wheel, 10)
    block((0.86, 0.92, 0.05), 0.02, screen, (0.44, 0, 0.215), wheel, 5)
    number = words("0°", 0.42, screen, (-0.47, -0.14, 0.225), wheel, "CENTER", 0.01)
    way = add(bpy.data.meshes.new("road"), "road", road, wheel)
    line = [add(bpy.data.meshes.new("line"), "line", screen, wheel) for _ in range(5)]
    racer = block((0.11, 0.2, 0.05), 0.03, white, (0.44, -0.28, 0.27), wheel, 4)

    # behind it: a pulley, the motor and its belt
    big = empty("pulley", rig)
    rod(1.0, 0.22, white, (0, 0, 0), big, 0.04, 128)
    for i in range(6):
        a = TAU * i / 6 + 0.5
        rod(0.15, 0.24, hole, (0.76 * math.cos(a), 0.76 * math.sin(a), 0), big, 0.01, 40)
    rod(0.24, 1.9, dark, (0, 0, -0.9), rig)
    MX, MY, MR = 2.5, -1.35, 0.42
    motor = empty("motor", rig)
    motor.location = (MX, MY, 0)
    block((1.0, 1.0, 0.9), 0.14, dark, (0, 0, -0.62), motor)
    small = empty("small", motor)
    rod(MR - 0.03, 0.24, white, (0, 0, 0), small, 0.03)
    for i in range(3):
        a = TAU * i / 3
        rod(0.08, 0.26, hole, (0.22 * math.cos(a), 0.22 * math.sin(a), 0), small, 0.01, 24)
    belt = add(bpy.data.meshes.new("belt"), "belt", grip, rig)
    N = 220
    TEETH = 64
    teeth = [block((0.035, 0.05, 0.2), 0.008, white, parent=rig, seg=2) for _ in range(TEETH)]

    # a light for every step to the left or the right
    lamps = []
    for i in range(-7, 8):
        m = material("lamp", "#ffffff", 0.3)
        a = math.pi / 2 - i * 0.115
        ball(0.075, m, (2.36 * math.cos(a), 2.36 * math.sin(a), 0.45), rig, 32)
        lamps.append((i, m))

    # two gloves. Each holds the rim at its side: a palm outside, a thumb on the front, fingers around the back
    suede = material("glove", "#ffffff", 0.55, sheen=0.3)
    cuff = material("cuff", "#f2361c", 0.45, coat=0.3)
    hands = []
    for s in (-1, 1):
        g = empty("hand", wheel)
        palm = ball(0.3, suede, (s * 0.27, -0.06, 0.2), g, 64)
        palm.scale = (0.92, 1.3, 0.86)
        for k in range(4):
            y = 0.3 - k * 0.19
            turn = [(s * (0.33 * math.cos(a)), y, 0.33 * math.sin(a)) for a in (mix(1.15, -2.3, i / 20) for i in range(21))]
            tube(turn, 0.105, suede, False, g, 10)
            for q in (turn[0], turn[-1]):
                ball(0.105, suede, q, g, 32)
        thumb = [(s * 0.2, -0.22, 0.34), (s * 0.02, -0.02, 0.37), (-s * 0.05, 0.24, 0.3)]
        tube(rounded(thumb, 0.2), 0.105, suede, False, g, 10)
        for q in (thumb[0], thumb[-1]):
            ball(0.105, suede, q, g, 32)
        wrist = empty("wrist", g)
        wrist.location = (s * 0.4, -0.42, 0.3)
        wrist.rotation_euler = (math.radians(62), 0, s * math.radians(38))
        rod(0.25, 0.3, suede, (0, 0, 0.02), wrist, 0.05)
        rod(0.29, 0.2, cuff, (0, 0, 0.24), wrist, 0.06)
        hands.append((s, g))

    look = camera((-1.9, -9.6, 7.0), (-0.15, -0.1, 2.0), 43, (0.1, -0.7, 2.5), 1.6)

    def loop(x0, y0, r0):
        """The belt around the wheel's pulley and the motor's, as N points."""
        to = math.atan2(MY - y0, MX - x0)
        far = max(1e-4, math.hypot(MX - x0, MY - y0))
        lean = math.acos(clamp((r0 - MR) / far, -1, 1))
        p, q = to + lean, to - lean
        a = [(x0 + r0 * math.cos(t), y0 + r0 * math.sin(t)) for t in (mix(p, q + TAU, i / 60) for i in range(61))]
        b = [(MX + MR * math.cos(t), MY + MR * math.sin(t)) for t in (mix(q, p, i / 40) for i in range(41))]
        return Way([*a, *b], True)

    def pose(u):
        # who has the wheel: the motor, then you
        mine = ease((u - 0.47) / 0.07) * (1 - ease((u - 0.91) / 0.07))
        near = ease((u - 0.38) / 0.12) * (1 - ease((u - 0.93) / 0.07))
        a = 0.5 * math.sin(TAU * 2 * u) + 0.24 * math.sin(TAU * 3 * u + 0.6) - 0.24 * math.sin(0.6)
        wheel.rotation_euler.z = a
        big.rotation_euler.z = a
        held = clamp(u, 0, 0.47)
        m = a if u < 0.47 or u > 0.98 else 0.5 * math.sin(TAU * 2 * held) + 0.24 * math.sin(TAU * 3 * held + 0.6) - 0.24 * math.sin(0.6)
        m = mix(m, a, ease((u - 0.91) / 0.07)) if u > 0.9 else m
        small.rotation_euler.z = m * 2.4
        number.data.body = f"{round(-math.degrees(a))}°"

        # the belt winds into the motor
        k = mine
        way_ = loop(mix(0, MX - 0.02, k), mix(0, MY + 0.02, k), mix(1.03, MR + 0.012, k))
        pts = [way_.go(way_.long * i / N)[0] for i in range(N)]
        v, f = [], []
        for i, p in enumerate(pts):
            n = (pts[(i + 1) % N] - pts[i - 1]).normalized()
            out = Vector((n.y, -n.x, 0)) * 0.05
            v += [(p.x, p.y, -0.1), (p.x + out.x, p.y + out.y, -0.1), (p.x + out.x, p.y + out.y, 0.1), (p.x, p.y, 0.1)]
        if len(belt.data.vertices) == len(v):
            belt.data.vertices.foreach_set("co", [c for p in v for c in p])
        else:
            for i in range(N):
                j = (i + 1) % N
                f += [(4 * i + e, 4 * i + (e + 1) % 4, 4 * j + (e + 1) % 4, 4 * j + e) for e in range(4)]
            belt.data.from_pydata(v, [], f)
        belt.data.update()
        for i, o in enumerate(teeth):
            p, n = way_.go((way_.long * i / TEETH + m * 1.03) % way_.long)
            o.location = (p.x + n.y * 0.045, p.y - n.x * 0.045, 0)
            o.rotation_euler.z = math.atan2(n.y, n.x)
            o.scale = (1 - ease(k * 1.4),) * 3

        # the colours turn over
        back, front = blend(SUN, INK, mine), blend(INK, SUN, mine)
        for o in (ground, hole):
            socket(o, "Base Color").default_value = (*back, 1)
        sky_light.inputs[0].default_value = (*blend(linear("#fff6dc"), linear("#5a5036"), mine), 1)
        for o in (dark, grip):
            socket(o, "Base Color").default_value = (*front, 1)
        tint(screen, blend(SUN, INK, mine), 0.25 * (1 - mine))
        socket(road, "Base Color").default_value = (*blend(INK, SUN, mine), 1)
        for i, o in lamps:
            d = clamp(-a * 9 - i + 1) if i > 0 else clamp(a * 9 + i + 1) if i < 0 else 1
            tint(o, blend(blend(back, front, 0.22), (1, 1, 1), d), 2.4 * d)

        # the road on its screen bends the way it steers
        y = [-0.43 + 0.86 * i / 24 for i in range(25)]
        bend = lambda t: 0.44 - 0.3 * a * ((t + 0.43) / 0.86) ** 2 * 0.62
        for o, w, ys, z in ((way, 0.17, y, 0.246), *((l, 0.012, [clamp(-0.43 + ((i + (u * 14) % 1) / 5) * 0.86 + e * 0.02, -0.43, 0.43) for e in range(5)], 0.25) for i, l in enumerate(line))):
            lay(o, [(bend(t) - w, t, z) for t in ys], [(bend(t) + w, t, z) for t in ys])
        racer.rotation_euler.z = a * 0.3

        for s, g in hands:
            off = 1 - near
            g.location = (s * (R + 1.5 * off), 0.04 - 2.1 * off, 1.5 * off)
            g.rotation_euler = (0.5 * off, 0, -s * 0.5 * off)
            g.scale = (ease(near * 3),) * 3
            for o in g.children_recursive:
                o.hide_render = near <= 0.001
        s = math.sin(TAU * u)
        look((-1.9 + 0.16 * s, -9.6, 7.0))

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


SETS = {"haee": haee, "cricket": cricket, "noise": noise, "lane": lane, "cnn-sim": simulator, "m5": home, "atv": atv, "subway": subway, "steering": steering}
# how far each picture is moved right and up (negative), so that what happens is clear of the fade
SHIFT = {"haee": (-0.05, -0.03), "cricket": (-0.09, -0.09), "noise": (0, 0), "lane": (-0.07, -0.11), "cnn-sim": (-0.1, -0.06), "m5": (-0.06, -0.11), "atv": (-0.05, -0.06), "subway": (0, 0), "steering": (0, 0)}
