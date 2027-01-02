"""Renders the films of the papers and, wider, of the patents (size=1152x720 samples=16; frames=480 or 600).
blender -b --factory-startup -P scripts/films/film.py -- <set> <folder> [frames=300] [size=768x576] [samples=24] [only=0,0.4]
`only` renders stills at those moments. scripts/films/encode.sh makes the videos."""
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import studio
from sets import SETS, SHIFT

args = sys.argv[sys.argv.index("--") + 1 :]
name, folder = args[:2]
opt = dict(a.split("=") for a in args[2:])
frames = int(opt.get("frames", 300))
w, h = map(int, opt.get("size", "768x576").split("x"))

studio.reset()
pose = SETS[name]()
s = bpy.context.scene
s.camera.data.shift_x, s.camera.data.shift_y = SHIFT[name]
s.render.engine = "CYCLES"
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "METAL"
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == "METAL"
c = s.cycles
c.device = "GPU"
c.samples = int(opt.get("samples", 24))
c.use_adaptive_sampling = True
c.adaptive_threshold = 0.03
c.use_denoising = True
c.denoiser = "OPENIMAGEDENOISE"
c.denoising_use_gpu = True
c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transparent_max_bounces = 6, 3, 4, 8
c.sample_clamp_indirect = 4
c.seed = 7
s.render.use_persistent_data = True
s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100
s.render.image_settings.file_format = "PNG"
s.view_settings.view_transform = "Khronos PBR Neutral"
s.view_settings.exposure = float(opt.get("exposure", 0))

todo = [(f"{name}-{v}", float(v)) for v in opt["only"].split(",")] if "only" in opt else [(f"{i:04d}", i / frames) for i in range(frames)]
start = time.time()
for file, u in todo:
    path = os.path.join(folder, f"{file}.png")
    if "only" not in opt and os.path.exists(path):
        continue
    pose(u)
    # an object with no size at all breaks every picture after it
    for o in s.objects:
        if 0 in o.scale:
            o.scale = [v or 0.001 for v in o.scale]
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)
print(f"{name}: {len(todo)} pictures, {(time.time() - start) / len(todo):.2f}s each")
