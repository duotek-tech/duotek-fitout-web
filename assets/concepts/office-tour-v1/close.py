"""close.py <folder> <width> <samples> [names...]   The close view of the ducts for the About section. The other two pictures there come from the walk."""
import sys; MINE = sys.argv[1:]; sys.argv = sys.argv[:1]
from model import *
folder, width, samples = MINE[0], int(MINE[1]), int(MINE[2]); names = MINE[3:]
# name: frame, camera, looks at, lens (mm on a 36 mm wide picture)
SHOTS = {"mep": (206, (3.5, 11.4, 6.2), (.45, 16.4, 2.5), 50)}
bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, "out", "model.blend")); bpy.context.view_layer.update(); s = bpy.context.scene
beam = [o for o in s.objects if o.get("part") == "beam"]; parts = [Part(o, o["part"]) for o in s.objects if o.get("part") and o["part"] != "beam"]
office.SUN = Vector((-.62, -.36, .70)).normalized(); sky(0, 1.7, 6); warm(); settings(samples, .04, 100, -.4); s.render.film_transparent = True; s.view_settings.look = "AgX - High Contrast"
c = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", c); s.collection.objects.link(cam); s.camera = cam; s.render.resolution_x, s.render.resolution_y = width, round(width * 1.45 / 2) * 2; c.sensor_fit = "HORIZONTAL"; c.sensor_width = 36; c.clip_start = .05; s.render.image_settings.color_mode = "RGBA"; os.makedirs(folder, exist_ok=True)
for n, (f, at, to, lens) in SHOTS.items():
    if names and n not in names: continue
    pose(parts, beam, f); cam.location = at; cam.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler(); c.lens = lens; s.render.filepath = f"{folder}/{n}.png"; t = time.time(); bpy.ops.render.render(write_still=True); print(n, round(time.time() - t, 1), "s", flush=True)
