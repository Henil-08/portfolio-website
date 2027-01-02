"""The seven apps as keys on a pad of metal, for "Apps I use": one picture with every key up, and each key on its way
down, cut to its own place. blender -b --factory-startup -P scripts/films/keys.py -- <icons> <folder> [size=2560x760] [samples=64] [steps=6] [only=up]
<icons> has <app>-sq.png: the icon with its corners filled, so it can wrap a key."""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
from studio import *

APPS = ["vscode", "claude", "gemini", "ardia", "notion", "jira", "spotify"]
args = sys.argv[sys.argv.index("--") + 1 :]
icons, folder = args[:2]
opt = dict(a.split("=") for a in args[2:])
W, H = map(int, opt.get("size", "2560x760").split("x"))
STEPS = int(opt.get("steps", 6))
GAP, DOWN = 1.17, 0.3


def room():
    """What the metal reflects: bright above, a dark band low down, one window."""
    w = bpy.data.worlds.new("room")
    bpy.context.scene.world = w
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    co = n.new("ShaderNodeTexCoord")
    sep = n.new("ShaderNodeSeparateXYZ")
    tip = n.new("ShaderNodeMath")
    tip.operation = "MULTIPLY_ADD"
    tip.inputs[1].default_value = 0.22
    half = n.new("ShaderNodeMath")
    half.operation = "MULTIPLY_ADD"
    half.inputs[1].default_value = half.inputs[2].default_value = 0.5
    ramp = n.new("ShaderNodeValToRGB")
    l.new(co.outputs["Generated"], sep.inputs[0])
    l.new(sep.outputs["X"], tip.inputs[0])
    l.new(sep.outputs["Z"], tip.inputs[2])
    l.new(tip.outputs[0], half.inputs[0])
    l.new(half.outputs[0], ramp.inputs[0])
    l.new(ramp.outputs[0], n["Background"].inputs[0])
    e = ramp.color_ramp.elements
    stops = [(0, "#24262e"), (0.42, "#14151b"), (0.52, "#70748a"), (0.58, "#ffffff"), (0.7, "#f4f4fa"), (0.78, "#4a4d5c"), (0.86, "#c9cbd8"), (0.93, "#5b5f72"), (1, "#f2f2f8")]
    while len(e) < len(stops):
        e.new(0.5)
    for el, (at, c) in zip(e, stops):
        el.position = at
        el.color = (*linear(c), 1)
    n["Background"].inputs[1].default_value = 0.8


def skin(app):
    """The icon, wrapped over the whole key from above."""
    m = material(app, "#ffffff", 0.34, coat=0.5)
    n, l = m.node_tree.nodes, m.node_tree.links
    co = n.new("ShaderNodeTexCoord")
    fit = n.new("ShaderNodeMapping")
    fit.inputs["Location"].default_value = (0.5, 0.5, 0)
    fit.inputs["Scale"].default_value = (0.985, 0.985, 1)
    pic = n.new("ShaderNodeTexImage")
    pic.image = bpy.data.images.load(os.path.join(os.path.abspath(icons), f"{app}-sq.png"))
    pic.extension = "EXTEND"
    l.new(co.outputs["Object"], fit.inputs[0])
    l.new(fit.outputs[0], pic.inputs[0])
    l.new(pic.outputs[0], n["Principled BSDF"].inputs["Base Color"])
    return m


def square(w, h, r):
    return rounded([(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)], r, 16, True)


reset()
room()
light((-4, -1, 8), (0, 0, 0), 5, 620, "#fff8ef")
light((7, 5, 5), (0, 0, 0), 3, 160, "#e6ecff")
ground = floor(material("ground", "#ffffff", 0.9), 40)
ground.is_shadow_catcher = True
metal = material("mercury", "#e9e9ee", 0.06, metal=1)
long = GAP * 6 + 1
pad = plate(square(long + 0.5, 1.52, 0.5), 0.5, 0.16, metal)
pad.location.z = 0.26
# the well the keys go down in
well = plate(square(long + 0.2, 1.17, 0.33), 0.02, 0.008, material("well", "#0c0d11", 0.5))
well.location.z = 0.515
keys = []
for i, app in enumerate(APPS):
    k = plate(square(0.86, 0.86, 0.2), 0.62, 0.075, skin(app))
    k.location = ((i - 3) * GAP, 0, 0)
    keys.append(k)
UP = 0.76
look = camera((0, -12.4, 19.5), (0, -0.07, 0.42), 80, (0, 0, 0.7), 14)


def pose(which=None, u=0.0):
    for i, k in enumerate(keys):
        k.location.z = UP - (DOWN * ease(u) if i == which else 0)


s = bpy.context.scene
s.render.engine = "CYCLES"
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "METAL"
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == "METAL"
c = s.cycles
c.device = "GPU"
c.samples = int(opt.get("samples", 64))
c.adaptive_threshold = 0.02
c.use_denoising = True
c.denoiser = "OPENIMAGEDENOISE"
c.denoising_use_gpu = True
c.max_bounces = 8
c.sample_clamp_indirect = 4
s.render.film_transparent = True
s.render.use_persistent_data = True
s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = W, H, 100
s.render.image_settings.file_format = "PNG"
s.render.image_settings.color_mode = "RGBA"
s.view_settings.view_transform = "Khronos PBR Neutral"


def shoot(name):
    s.render.filepath = os.path.join(folder, name + ".png")
    bpy.ops.render.render(write_still=True)


pose()
bpy.context.view_layer.update()
if opt.get("only") == "down":
    pose(1, 1)
shoot("up")
# each key's place in the picture, as shares of it
places = []
for k in keys:
    x0, y0 = k.location.x, k.location.y
    p = [world_to_camera_view(s, s.camera, Vector((x0 + a * 0.585, y0 + b * 0.6, z))) for a in (-1, 1) for b in (-1, 1) for z in (0.5, UP + 0.33)]
    places.append([min(q.x for q in p), 1 - max(q.y for q in p), max(q.x for q in p), 1 - min(q.y for q in p)])
json.dump(places, open(os.path.join(folder, "places.json"), "w"))
if "only" not in opt:
    s.render.use_border = s.render.use_crop_to_border = True
    for i, (a, b, c_, d) in enumerate(places):
        s.render.border_min_x, s.render.border_max_x = a, c_
        s.render.border_min_y, s.render.border_max_y = 1 - d, 1 - b
        for j in range(1, STEPS + 1):
            pose(i, j / STEPS)
            shoot(f"{APPS[i]}-{j}")
