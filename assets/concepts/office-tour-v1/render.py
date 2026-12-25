"""render.py keys|depth <wide|tall> <folder> <samples> [first last]   (numbers of true frames)"""
import sys; ARGS = sys.argv[1:]; sys.argv = sys.argv[:1]
from office import *
import office
mode, name, folder, samples = ARGS[0], ARGS[1], ARGS[2], int(ARGS[3]); tall = name == "tall"; shape = path.TALL if tall else path.WIDE
first, last = (int(ARGS[4]), int(ARGS[5])) if len(ARGS) > 5 else (0, len(path.film(tall)[0]) - 1)
os.makedirs(folder, exist_ok=True); build(); sky(0, 3.2, 11); settings(samples, .08, 100, .45); cam = camera(shape); s = bpy.context.scene
keys, film = path.film(tall)
if mode == "keys": jobs = [(f"{folder}/key-{i:03d}", keys[i]) for i in range(first, last + 1)]
else:
    jobs = [(f"{folder}/keyz-{i:03d}", keys[i]) for i in range(first, last + 1)] + [(f"{folder}/filmz-{i:03d}", film[i]) for i in range(first * path.BETWEEN, min(len(film), last * path.BETWEEN))]
    s.cycles.samples = 1; s.cycles.use_adaptive_sampling = False; s.cycles.use_denoising = False; s.cycles.max_bounces = 0; s.cycles.pixel_filter_type = "BOX"; s.cycles.filter_width = .01
    for o in bpy.data.objects:
        if o.type == "LIGHT": o.hide_render = True
    for m in ("glass", "window"):
        t = M[m].node_tree; t.nodes.clear(); t.links.new(new(t, "BsdfTransparent").outputs[0], new(t, "OutputMaterial").inputs[0])
    # Only distances count here, so every solid material becomes the simplest one there is.
    for m in bpy.data.materials:
        t = m.node_tree
        if not t: continue
        b = t.nodes.get("Principled BSDF"); clear = m.name in ("sheer", "glass", "window") or (b and (b.inputs["Alpha"].is_linked or b.inputs["Alpha"].default_value < 1))
        if not clear: t.nodes.clear(); t.links.new(new(t, "Emission").outputs[0], new(t, "OutputMaterial").inputs[0])
    v = s.view_layers[0]; v.use_pass_z = True; v.use_pass_object_index = True; v.use_pass_combined = False
    im = s.render.image_settings
    try: im.media_type = "MULTI_LAYER_IMAGE"
    except Exception: pass
    im.file_format = "OPEN_EXR_MULTILAYER"; im.color_depth = "32"; im.exr_codec = "ZIPS"
print("jobs", len(jobs), flush=True); t0 = time.time()
for n, (file, y) in enumerate(jobs):
    out = file + (".png" if mode == "keys" else ".exr")
    if os.path.exists(out): continue
    move(y); aim(cam, *path.pose(y, tall)); r = s.render; d = -y; r.use_border = False
    if mode == "depth": r.resolution_percentage = 200 if "filmz" in file else 100
    if d > 1.2:   # only what shows through the front doors, also from a step beside the walk
        w = shape["size"][0] / shape["size"][1]; half = 2.4 / (d * shape["lens"] * w) + .015; up, down = shape["aim"] - (3.2 - 1.6) / (d * shape["lens"]) * 1.1, shape["aim"] + 1.6 / (d * shape["lens"]) * 1.05
        r.use_border = True; r.use_crop_to_border = False; r.border_min_x, r.border_max_x = max(0, .5 - half), min(1, .5 + half); r.border_min_y, r.border_max_y = max(0, 1 - down), min(1, 1 - up)
    r.filepath = file; r.use_file_extension = True; t = time.time(); bpy.ops.render.render(write_still=True)
    if n % 8 == 0 or len(jobs) < 40: print(os.path.basename(file), round(y, 2), round(time.time() - t, 1), "s, total", round(time.time() - t0), flush=True)
