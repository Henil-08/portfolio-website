"""What the films share: a studio with soft light, materials, rounded things, paths and a small car.
One unit is roughly a hand wide. A film is a function that builds its set and returns pose(u), which puts
everything where it is at u, from 0 to 1. pose(0) and pose(1) have to be the same, so the film loops."""
import math
import os
import random

import bmesh
import bpy
from mathutils import Matrix, Vector

TAU = math.tau


def clamp(v, a=0.0, b=1.0):
    return max(a, min(b, v))


def ease(u):
    u = clamp(u)
    return u * u * u * (u * (u * 6 - 15) + 10)


def mix(a, b, u):
    return a + (b - a) * u


def linear(hex_):
    v = [int(hex_[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v)


def material(name, colour, rough=0.4, metal=0.0, coat=0.0, glow=0.0, alpha=1.0, glass=0.0, sss=0.0, film=0.0, sheen=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    c = (*linear(colour), 1)
    p.inputs["Base Color"].default_value = c
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    p.inputs["Coat Weight"].default_value = coat
    p.inputs["Coat Roughness"].default_value = 0.06
    p.inputs["Emission Color"].default_value = c
    p.inputs["Emission Strength"].default_value = glow
    p.inputs["Alpha"].default_value = alpha
    p.inputs["Transmission Weight"].default_value = glass
    p.inputs["Subsurface Weight"].default_value = sss
    p.inputs["Subsurface Scale"].default_value = 0.08
    p.inputs["Sheen Weight"].default_value = sheen
    if film:
        p.inputs["Thin Film Thickness"].default_value = film
        p.inputs["Thin Film IOR"].default_value = 1.45
    return m


def socket(m, name):
    return m.node_tree.nodes["Principled BSDF"].inputs[name]


def mercury():
    return material("mercury", "#f4f6fa", 0.04, metal=1, film=420)


def add(mesh_or_curve, name, mat=None, parent=None):
    o = bpy.data.objects.new(name, mesh_or_curve)
    bpy.context.scene.collection.objects.link(o)
    if mat:
        o.data.materials.append(mat)
    if parent:
        o.parent = parent
    return o


def empty(name="group", parent=None):
    return add(None, name, parent=parent)


def smooth(o):
    for f in o.data.polygons:
        f.use_smooth = True
    return o


def built(name, make, mat=None, parent=None):
    """A mesh from a bmesh operator."""
    b = bmesh.new()
    make(b)
    me = bpy.data.meshes.new(name)
    b.to_mesh(me)
    b.free()
    return smooth(add(me, name, mat, parent))


def block(size, r, mat, at=(0, 0, 0), parent=None, seg=8):
    o = built("block", lambda b: bmesh.ops.create_cube(b, size=1, matrix=Matrix.Diagonal((*size, 1))), mat, parent)
    v = o.modifiers.new("round", "BEVEL")
    v.width, v.segments, v.limit_method = r, seg, "NONE"
    o.location = at
    return o


def rod(r, h, mat, at=(0, 0, 0), parent=None, round_=0.02, seg=64):
    """An upright cylinder with soft edges. `at` is its middle."""
    o = built("rod", lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=h), mat, parent)
    if round_:
        v = o.modifiers.new("round", "BEVEL")
        v.width, v.segments, v.limit_method, v.angle_limit = round_, 5, "ANGLE", 0.8
    o.location = at
    return o


def ball(r, mat, at=(0, 0, 0), parent=None, seg=96):
    o = built("ball", lambda b: bmesh.ops.create_uvsphere(b, u_segments=seg, v_segments=seg // 2, radius=r), mat, parent)
    o.location = at
    return o


def lathe(profile, mat, at=(0, 0, 0), parent=None, seg=128):
    """Turned on a lathe: profile is (radius, height) from bottom to top."""
    me = bpy.data.meshes.new("lathe")
    v = [(r * math.cos(a), r * math.sin(a), z) for r, z in profile for a in (TAU * i / seg for i in range(seg))]
    f = [(j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i) for j in range(len(profile) - 1) for i in range(seg)]
    me.from_pydata(v, [], f)
    o = smooth(add(me, "lathe", mat, parent))
    o.location = at
    return o


def rounded(points, r, steps=14, shut=False):
    """A line through points with its corners rounded."""
    p = [Vector((*q, 0)) if len(q) == 2 else Vector(q) for q in points]
    out = []
    n = len(p)
    for i, q in enumerate(p):
        if not shut and i in (0, n - 1):
            out.append(q)
            continue
        a, b = p[i - 1] - q, p[(i + 1) % n] - q
        k = min(r, a.length * 0.49, b.length * 0.49)
        s, e = q + a.normalized() * k, q + b.normalized() * k
        out += [s.lerp(q, t).lerp(q.lerp(e, t), t) for t in (j / steps for j in range(steps + 1))]
    return out


class Way:
    """A line you can travel: at(s) for s from 0 to 1, or by length with go(d)."""

    def __init__(self, points, shut=False):
        self.p = [Vector((*q, 0)) if len(q) == 2 else Vector(q) for q in points]
        if shut:
            self.p.append(self.p[0].copy())
        self.shut = shut
        self.d = [0.0]
        for a, b in zip(self.p, self.p[1:]):
            self.d.append(self.d[-1] + (b - a).length)
        self.long = self.d[-1]

    def go(self, d):
        d = d % self.long if self.shut else d
        if d <= 0:
            return self.p[0] + (self.p[0] - self.p[1]).normalized() * -d, (self.p[1] - self.p[0]).normalized()
        if d >= self.long:
            return self.p[-1] + (self.p[-1] - self.p[-2]).normalized() * (d - self.long), (self.p[-1] - self.p[-2]).normalized()
        lo, hi = 0, len(self.d) - 1
        while hi - lo > 1:
            m = (lo + hi) // 2
            lo, hi = (m, hi) if self.d[m] <= d else (lo, m)
        k = (d - self.d[lo]) / max(1e-9, self.d[hi] - self.d[lo])
        return self.p[lo].lerp(self.p[hi], k), (self.p[hi] - self.p[lo]).normalized()

    def near(self, q):
        q = Vector((*q, 0)) if len(q) == 2 else Vector(q)
        best = (1e9, 0.0)
        for i, (a, b) in enumerate(zip(self.p, self.p[1:])):
            k = clamp((q - a).dot(b - a) / max(1e-12, (b - a).length_squared))
            best = min(best, ((a.lerp(b, k) - q).length, self.d[i] + k * (b - a).length))
        return best[1]

    def turned(self, d, soft=0.12):
        """Its heading, without a jerk at the joints."""
        a, b = self.go(d - soft)[0], self.go(d + soft)[0]
        return math.atan2(b.y - a.y, b.x - a.x)


def tube(points, r, mat, shut=False, parent=None, res=10):
    c = bpy.data.curves.new("tube", "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = "3D", r, res, True
    s = c.splines.new("POLY")
    s.points.add(len(points) - 1)
    for q, p in zip(s.points, points):
        q.co = (*p, 1) if len(p) == 3 else (*p, 0, 1)
    s.use_cyclic_u = shut
    s.use_smooth = True
    return add(c, "tube", mat, parent)


def plate(outline, thick, r, mat, parent=None, shut=True, holes=()):
    """A flat outline cut from a sheet, with rounded edges."""
    c = bpy.data.curves.new("plate", "CURVE")
    c.dimensions, c.fill_mode, c.extrude, c.bevel_depth, c.bevel_resolution = "2D", "BOTH", max(0, thick / 2 - r), r, 6
    for line in (outline, *holes):
        s = c.splines.new("POLY")
        s.points.add(len(line) - 1)
        for q, p in zip(s.points, line):
            q.co = (p[0], p[1], 0, 1)
        s.use_cyclic_u = shut
        s.use_smooth = True
    return add(c, "plate", mat, parent)


def words(text, size, mat, at=(0, 0, 0), parent=None, align="LEFT", thick=0.006):
    """Text in the site's own typeface, lying on the ground. `at` is its left end (or middle) on the line."""
    c = bpy.data.curves.new("words", "FONT")
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "archivo.ttf")
    c.font = bpy.data.fonts.load(path, check_existing=True)
    c.body, c.size, c.align_x, c.extrude, c.space_character = text, size, align, thick, 0.97
    o = add(c, "words", mat, parent)
    o.location = at
    return o


def tint(m, colour, glow=None):
    """A material in another colour, given as light (linear)."""
    socket(m, "Base Color").default_value = socket(m, "Emission Color").default_value = (*colour, 1)
    if glow is not None:
        socket(m, "Emission Strength").default_value = glow


def blend(a, b, u):
    return [mix(x, y, u) for x, y in zip(a, b)]


def strip(name, mat):
    """A ribbon whose shape is set again in every frame, with lay()."""
    return add(bpy.data.meshes.new(name), name, mat)


def lay(o, left, right, lift=0.0):
    me = o.data
    v = [(*p[:2], (p[2] if len(p) > 2 else 0) + lift) for pair in zip(left, right) for p in pair]
    if len(me.vertices) == len(v):
        # the mesh stays and only its points move
        me.vertices.foreach_set("co", [n for p in v for n in p])
    else:
        me.clear_geometry()
        me.from_pydata(v, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(left) - 1)])
    me.update()


def floor(mat, size=80, z=0.0):
    o = built("floor", lambda b: bmesh.ops.create_grid(b, x_segments=1, y_segments=1, size=size), mat)
    o.location.z = z
    return o


def light(at, to, size, power, colour="#ffffff", shape="DISK"):
    d = bpy.data.lights.new("light", "AREA")
    d.shape, d.size, d.energy, d.color = shape, size, power, linear(colour)
    o = add(d, "light")
    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    return o


def sky(colour, strength):
    w = bpy.data.worlds.new("sky")
    bpy.context.scene.world = w
    w.use_nodes = True
    b = w.node_tree.nodes["Background"]
    b.inputs[0].default_value = (*linear(colour), 1)
    b.inputs[1].default_value = strength
    return b


def camera(at, to, lens, focus=None, f=2.8):
    d = bpy.data.cameras.new("camera")
    d.lens, d.sensor_width = lens, 36
    o = add(d, "camera")
    bpy.context.scene.camera = o
    d.dof.use_dof = True
    d.dof.aperture_fstop = f

    def look(at=at, to=to, focus=focus or to):
        o.location = at
        o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
        d.dof.focus_distance = (Vector(focus) - Vector(at)).length

    look()
    return look


def studio(warm="#fff4e6", cool="#e8f0ff", key=900, fill=260, world="#ffffff", sky_=0.55):
    """A big soft lamp from the left, a cooler one from behind on the right, and a white room around."""
    light((-5, -3, 8), (0, 0, 0), 5, key, warm)
    light((6, 6, 5), (0, 0, 0), 3.5, fill, cool)
    return sky(world, sky_)


def car(colour, scale=1.0):
    """A small toy car, a hand long: soft body, dark glass, four wheels. It looks towards +x."""
    g = empty("car")
    paint = material("paint", colour, 0.28, coat=1)
    glass = material("glass", "#15181d", 0.08, coat=1)
    black = material("tyre", "#1b1c1f", 0.65)
    steel = material("rim", "#e9ebef", 0.25, metal=0.6)
    turn = Matrix.Rotation(math.pi / 2, 4, "X")
    side = rounded([(-0.5, 0.1), (-0.52, 0.27), (-0.36, 0.33), (0.2, 0.33), (0.47, 0.26), (0.53, 0.12), (0.5, 0.08)], 0.11, shut=True)
    body = plate(side, 0.5, 0.075, paint, g)
    body.matrix_local = turn
    top = rounded([(-0.38, 0.26), (-0.28, 0.5), (0.02, 0.5), (0.22, 0.26)], 0.1, shut=True)
    cabin = plate(top, 0.43, 0.06, glass, g)
    cabin.matrix_local = turn
    block((0.31, 0.4, 0.075), 0.036, paint, (-0.125, 0, 0.505), g)
    wheels = []
    for x in (-0.3, 0.3):
        for y in (-0.245, 0.245):
            w = empty("wheel", g)
            w.location = (x, y, 0.12)
            t = rod(0.12, 0.1, black, parent=w, round_=0.03)
            r = rod(0.062, 0.112, steel, parent=w, round_=0.012)
            t.rotation_euler = r.rotation_euler = (math.pi / 2, 0, 0)
            wheels.append(w)
    lamp = material("lamp", "#fffbe8", 0.2, glow=3)
    tail = material("tail", "#ff3322", 0.3, glow=2)
    for y in (-0.16, 0.16):
        ball(0.042, lamp, (0.5, y, 0.215), g, 24)
        ball(0.036, tail, (-0.515, y, 0.235), g, 24)
    g.scale = (scale,) * 3
    return g, wheels


def tree(at, size, mat, trunk, parent=None):
    g = empty("tree", parent)
    rod(0.035, 0.4, trunk, (0, 0, 0.2), g, 0.01, 20)
    crown = ball(0.24, mat, (0, 0, 0.55), g, 48)
    crown.scale = (1, 1, 1.18)
    g.location = at
    g.scale = (size,) * 3
    return g


def reset(seed=4):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(seed)
