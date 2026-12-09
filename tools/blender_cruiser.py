# Renders one of the title cruiser designs (src/cruiser3d.js) in Blender, from the JSON that  node tools/cruiser-render.mjs json OUT.json all  writes.
#   blender -b -P tools/blender_cruiser.py -- DESIGNS.json DESIGN OUT.png [--res 1920 1080] [--samples 96] [--sky]
# DESIGN is spear, hammer, wedge or twin. The picture is RGBA with a transparent sky unless --sky is given (a dark teal sky with stars).
# Her units: length 100 along +x (nose +x), +y up, +z to port; Blender's own are Z up, so (x, y, z) goes to (x, -z, y), a plain turn.
# Nothing here is a number of the game: it only draws the blocks the node file made. The palette lives in src/cruiser3d.js (CR3.pal and CR3.designs).
import bpy, sys, json, math, random
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
src, design, out = argv[0], argv[1], argv[2]
res = (1920, 1080); samples = 96; sky = '--sky' in argv
if '--res' in argv: i = argv.index('--res'); res = (int(argv[i + 1]), int(argv[i + 2]))
if '--samples' in argv: samples = int(argv[argv.index('--samples') + 1])

data = json.load(open(src))
if isinstance(data, list): data = next(d for d in data if d['design'] == design)
conv = lambda p: (p[0], -p[2], p[1])

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---- the blocks: one mesh per colour (and per lit/unlit), one material each ----
groups = {}
for q in data['quads']:
    key = (tuple(round(x, 2) for x in q['c']), 1 if q['e'] else 0)
    groups.setdefault(key, []).append(q['p'])
bbmin = [1e9] * 3; bbmax = [-1e9] * 3
for key, quads in groups.items():
    col, lit = key
    verts, faces = [], []
    for p in quads:
        base = len(verts)
        for v in p:
            c = conv(v); verts.append(c)
            for k in range(3): bbmin[k] = min(bbmin[k], c[k]); bbmax[k] = max(bbmax[k], c[k])
        faces.append((base, base + 1, base + 2, base + 3))
    me = bpy.data.meshes.new('m'); me.from_pydata(verts, [], faces); me.update()
    ob = bpy.data.objects.new('cruiser', me); scene.collection.objects.link(ob)
    mat = bpy.data.materials.new('mat'); mat.use_nodes = True; nt = mat.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    outn = nt.nodes.new('ShaderNodeOutputMaterial')
    if lit:
        em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (col[0], col[1], col[2], 1); em.inputs['Strength'].default_value = 7.0; nt.links.new(em.outputs[0], outn.inputs[0])
    else:
        bs = nt.nodes.new('ShaderNodeBsdfPrincipled'); bs.inputs['Base Color'].default_value = (col[0] ** 2.2 * 1.0, col[1] ** 2.2, col[2] ** 2.2, 1)   # (the node file's colours are as seen; Blender wants linear)
        bs.inputs['Metallic'].default_value = 0.55; bs.inputs['Roughness'].default_value = 0.42; nt.links.new(bs.outputs[0], outn.inputs[0])
    me.materials.append(mat)
    # a bevel makes every edge catch the light: the small blocks read as machined parts
    bv = ob.modifiers.new('bevel', 'BEVEL'); bv.width = 0.05; bv.segments = 1; bv.limit_method = 'ANGLE'

ctr = Vector([(bbmin[k] + bbmax[k]) / 2 for k in range(3)]); rad = (Vector(bbmax) - Vector(bbmin)).length / 2

# ---- the sky, the sun and the fill ----
world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True
bg = world.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (0.004, 0.012, 0.02, 1); bg.inputs['Strength'].default_value = 1.0
sun = bpy.data.lights.new('key', 'SUN'); sun.energy = 4.0; sun.angle = math.radians(6)
so = bpy.data.objects.new('key', sun); scene.collection.objects.link(so)
# the key light from the upper left front of the view, as the node preview has it (0.45, 0.8, -0.35 in her units)
L = Vector(conv((0.45, 0.8, -0.35))); so.rotation_euler = L.to_track_quat('Z', 'Y').to_euler()
fill = bpy.data.lights.new('fill', 'AREA'); fill.energy = 4000; fill.size = 60; fill.color = (0.5, 0.7, 1.0)
fo = bpy.data.objects.new('fill', fill); scene.collection.objects.link(fo); fo.location = ctr + Vector((-60, 70, -40))
fo.rotation_euler = (ctr - fo.location).to_track_quat('-Z', 'Y').to_euler()
if sky:
    rnd = random.Random(7); mesh = bpy.data.meshes.new('stars'); vs = []
    for i in range(900):
        d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
        if d.length > 0.01: vs.append((ctr + d.normalized() * 900))
    mesh.from_pydata([tuple(v) for v in vs], [], []); so2 = bpy.data.objects.new('stars', mesh); scene.collection.objects.link(so2)
    scene.render.film_transparent = False
else:
    scene.render.film_transparent = True

# ---- the camera: the node preview's three-quarter view, framed on the whole ship ----
eye0 = Vector(conv((-92, 66, -80))); tgt0 = Vector(conv((-2, 1, 0))); d = (eye0 - tgt0).normalized()
fov = 26.0; dist = rad / math.sin(math.radians(fov) / 2) * 0.74
cam = bpy.data.cameras.new('cam'); cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(fov)
co = bpy.data.objects.new('cam', cam); scene.collection.objects.link(co); co.location = ctr + d * dist
co.rotation_euler = (ctr - co.location).to_track_quat('-Z', 'Y').to_euler(); scene.camera = co

scene.render.engine = 'CYCLES'; scene.cycles.samples = samples; scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y = res; scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'; scene.render.image_settings.color_mode = 'RGBA'; scene.render.filepath = out
try: scene.view_settings.view_transform = 'Filmic'
except Exception: pass
bpy.ops.render.render(write_still=True)
print('rendered', design, '->', out)
