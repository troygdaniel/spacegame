# Renders one of the title cruiser designs (src/cruiser3d.js) in Blender, from the JSON that  node tools/cruiser-render.mjs json OUT.json all  writes.
#   blender -b -P tools/blender_cruiser.py -- DESIGNS.json DESIGN OUT.png [--res 1920 1080] [--samples 96] [--sky]
# DESIGN is spear, hammer, wedge or twin. The picture is RGBA with a transparent sky unless --sky is given (a dark teal sky with stars).
# Her units: length 100 along +x (nose +x), +y up, +z to port; Blender's own are Z up, so (x, y, z) goes to (x, -z, y), a plain turn.
# Nothing here is a number of the game: it only draws the blocks the node file made. The palette lives in src/cruiser3d.js (CR3.pal and CR3.designs).
import bpy, sys, json, math, random
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
src, design, out = argv[0], argv[1], argv[2]
res = (1920, 1080); samples = 96; sky = '--sky' in argv; worn = '--worn' in argv
if '--res' in argv: i = argv.index('--res'); res = (int(argv[i + 1]), int(argv[i + 2]))
if '--samples' in argv: samples = int(argv[argv.index('--samples') + 1])

data = json.load(open(src))
if isinstance(data, list): data = next(d for d in data if d['design'] == design)
conv = lambda p: (p[0], -p[2], p[1])

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---- the blocks: one mesh per colour (and per lit/unlit), one material each. A big plain face is cut into raised panels with a seam between them (the little extrusion is real geometry), each a little different in tone ----
def hsh(a, b):
    x = math.sin(a * 127.1 + b * 311.7) * 43758.5453
    return x - math.floor(x)

def lerp3(a, b, t): return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)
def add3(a, b): return (a[0] + b[0], a[1] + b[1], a[2] + b[2])
def mul3(a, k): return (a[0] * k, a[1] * k, a[2] * k)

def panels(p, seed, pn=2.8, gap=0.035, rise=0.07):
    """the panels of one outward-facing quad: a list of (four corners, four corners of the raised top, tone); small quads come back whole"""
    p0, p1, p2, p3 = [Vector(conv(v)) for v in p]
    n = (p1 - p0).cross(p3 - p0)
    if n.length < 1e-9: return []
    n.normalize(); lu = (p1 - p0).length; lv = (p3 - p0).length
    if lu < 2.0 or lv < 2.0 or lu * lv < 7.0: return [([p0, p1, p2, p3], None, 0.85 + 0.3 * hsh(seed, 1))]
    nu = max(1, min(9, round(lu / pn))); nv = max(1, min(9, round(lv / pn))); res = []
    pt = lambda s, t: (p0 + (p1 - p0) * s) * (1 - t) + (p3 + (p2 - p3) * s) * t
    for i in range(nu):
        for j in range(nv):
            gu = gap / lu * 2.2; gv = gap / lv * 2.2
            s0, s1, t0, t1 = i / nu + gu, (i + 1) / nu - gu, j / nv + gv, (j + 1) / nv - gv
            base = [pt(s0, t0), pt(s1, t0), pt(s1, t1), pt(s0, t1)]
            r = rise * (0.5 + hsh(seed + i, j + 3) * 1.1)
            top = [c + n * r for c in base]
            res.append((base, top, 0.86 + 0.28 * hsh(seed * 3 + i * 7, j * 5 + 1)))
    return res

groups = {}
bbmin = [1e9] * 3; bbmax = [-1e9] * 3
def grp(col, mode, smooth):
    key = (col, mode, smooth)
    if key not in groups: groups[key] = {'v': [], 'f': [], 't': []}
    return groups[key]
def face(g, vs, tone):
    base = len(g['v'])
    for v in vs:
        g['v'].append(tuple(v))
        for k in range(3): bbmin[k] = min(bbmin[k], v[k]); bbmax[k] = max(bbmax[k], v[k])
    g['f'].append(tuple(range(base, base + len(vs)))); g['t'].append(tone)
for qi, q in enumerate(data['quads']):
    col = tuple(round(x, 2) for x in q['c']); mode = 2 if q.get('pl') else (1 if q['e'] else 0); p = q['p']
    if mode:
        face(grp(col, mode, 0), [conv(v) for v in p], 1.0); continue
    if q.get('sm'):                                  # the lofted hull: the smooth skin, and over it (where it says) the raised armour plates
        face(grp(col, 0, 1), [conv(v) for v in p], 0.95 + 0.1 * hsh(qi, 2))
        if q.get('plate'):
            for base, top, tone in panels(p, qi, 5.0, 0.07, 0.16):
                if top is None: continue
                g = grp(col, 0, 0); face(g, top, tone)
                for k in range(4): face(g, [base[k], base[(k + 1) % 4], top[(k + 1) % 4], top[k]], tone * 0.7)
        continue
    g = grp(col, 0, 0)
    if q.get('np'):                                   # a sculpted block: plain faces (the bevel in the shader rounds its edges), no panel grid
        face(g, [conv(v) for v in p], 0.95 + 0.1 * hsh(qi, 3)); continue
    for base, top, tone in panels(p, qi):
        if top is None: face(g, base, tone); continue
        face(g, top, tone)
        for k in range(4): face(g, [base[k], base[(k + 1) % 4], top[(k + 1) % 4], top[k]], tone * 0.72)   # the panel's edge, in shade
for key, G in groups.items():
    col, lit, smooth = key; verts, faces, tones = G['v'], G['f'], G['t']
    me = bpy.data.meshes.new('m'); me.from_pydata(verts, [], faces); me.update()
    ca = me.color_attributes.new(name='Col', type='FLOAT_COLOR', domain='CORNER')
    for poly in me.polygons:
        t = tones[poly.index]; poly.use_smooth = bool(smooth)
        for li in poly.loop_indices: ca.data[li].color = (t, t, t, 1.0)
    ob = bpy.data.objects.new('cruiser', me); scene.collection.objects.link(ob)
    mat = bpy.data.materials.new('mat'); mat.use_nodes = True; nt = mat.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    outn = nt.nodes.new('ShaderNodeOutputMaterial')
    if lit == 2:   # an engine's plume: blue, strongest at the nozzle and fading to nothing astern (by the object's x)
        em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (0.12, 0.4, 1.0, 1); em.inputs['Strength'].default_value = 0.9
        tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader')
        tcx = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange')
        mr.inputs['From Min'].default_value = -60.0; mr.inputs['From Max'].default_value = -70.0; mr.inputs['To Min'].default_value = 0.55; mr.inputs['To Max'].default_value = 0.0; mr.clamp = True
        nt.links.new(tcx.outputs['Object'], sp.inputs[0]); nt.links.new(sp.outputs['X'], mr.inputs['Value']); nt.links.new(mr.outputs[0], mx.inputs['Fac'])
        nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], outn.inputs[0])
    elif lit:
        em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (col[0], col[1], col[2], 1)
        em.inputs['Strength'].default_value = 16.0 if col[2] > col[0] + 0.25 else 4.0   # engine cores blue and strong; windows warm
        nt.links.new(em.outputs[0], outn.inputs[0])
    else:
        bs = nt.nodes.new('ShaderNodeBsdfPrincipled')
        base = nt.nodes.new('ShaderNodeRGB'); base.outputs[0].default_value = (col[0] ** 2.2, col[1] ** 2.2, col[2] ** 2.2, 1)   # the node file's colours are as seen; Blender wants linear
        vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs['Factor'].default_value = 1.0
        nt.links.new(base.outputs[0], mix.inputs['A']); nt.links.new(vc.outputs['Color'], mix.inputs['B'])
        # grime: a fine noise darkens and roughens here and there; ambient occlusion darkens the crevices between the plates
        tc = nt.nodes.new('ShaderNodeTexCoord'); no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 5.0; no.inputs['Detail'].default_value = 8.0; no.inputs['Roughness'].default_value = 0.7
        nt.links.new(tc.outputs['Object'], no.inputs['Vector'])
        gr = nt.nodes.new('ShaderNodeMapRange'); gr.inputs['From Min'].default_value = 0.35; gr.inputs['From Max'].default_value = 0.75; gr.inputs['To Min'].default_value = 1.0; gr.inputs['To Max'].default_value = 0.42 if worn else 0.6
        nt.links.new(no.outputs['Fac'], gr.inputs['Value'])
        ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = 2.4; ao.samples = 8
        m2 = nt.nodes.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'MULTIPLY'; m2.inputs['Factor'].default_value = 1.0
        nt.links.new(mix.outputs['Result'], m2.inputs['A']); nt.links.new(ao.outputs['Color'], m2.inputs['B'])
        m3 = nt.nodes.new('ShaderNodeMix'); m3.data_type = 'RGBA'; m3.blend_type = 'MULTIPLY'; m3.inputs['Factor'].default_value = 1.0
        gc = nt.nodes.new('ShaderNodeCombineColor'); [nt.links.new(gr.outputs[0], gc.inputs[i]) for i in range(3)]
        nt.links.new(m2.outputs['Result'], m3.inputs['A']); nt.links.new(gc.outputs[0], m3.inputs['B']); nt.links.new(m3.outputs['Result'], bs.inputs['Base Color'])
        rg = nt.nodes.new('ShaderNodeMapRange'); rg.inputs['From Min'].default_value = 0.4; rg.inputs['From Max'].default_value = 0.7; rg.inputs['To Min'].default_value = 0.78 if worn else 0.42; rg.inputs['To Max'].default_value = 0.97 if worn else 0.78
        nt.links.new(no.outputs['Fac'], rg.inputs['Value']); nt.links.new(rg.outputs[0], bs.inputs['Roughness'])
        bv = nt.nodes.new('ShaderNodeBevel'); bv.inputs['Radius'].default_value = 0.07; bv.samples = 6; nt.links.new(bv.outputs[0], bs.inputs['Normal'])   # every edge catches the light
        bs.inputs['Metallic'].default_value = 0.12 if worn else 0.38; nt.links.new(bs.outputs[0], outn.inputs[0])
    me.materials.append(mat)

ctr = Vector([(bbmin[k] + bbmax[k]) / 2 for k in range(3)]); rad = (Vector(bbmax) - Vector(bbmin)).length / 2

# ---- the sky, the sun and the fill ----
world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True
wn = world.node_tree; [wn.nodes.remove(n) for n in list(wn.nodes)]
wo = wn.nodes.new('ShaderNodeOutputWorld'); fillbg = wn.nodes.new('ShaderNodeBackground'); skybg = wn.nodes.new('ShaderNodeBackground'); lp = wn.nodes.new('ShaderNodeLightPath'); wm = wn.nodes.new('ShaderNodeMixShader')
fillbg.inputs['Color'].default_value = (0.01, 0.03, 0.05, 1); fillbg.inputs['Strength'].default_value = 0.6      # what lights the shadows (a faint cold sky)
# what the camera sees with --sky: a dark teal nebula (two layers of noise through a colour ramp) and fine stars (the points of a Voronoi)
wtc = wn.nodes.new('ShaderNodeTexCoord'); n1 = wn.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 2.2; n1.inputs['Detail'].default_value = 10.0; n1.inputs['Roughness'].default_value = 0.62
n2 = wn.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 0.9; n2.inputs['Detail'].default_value = 4.0
r1 = wn.nodes.new('ShaderNodeValToRGB'); r1.color_ramp.elements[0].position = 0.38; r1.color_ramp.elements[0].color = (0.002, 0.006, 0.012, 1); r1.color_ramp.elements[1].position = 0.78; r1.color_ramp.elements[1].color = (0.02, 0.12, 0.14, 1)
mixn = wn.nodes.new('ShaderNodeMix'); mixn.data_type = 'RGBA'; mixn.blend_type = 'MULTIPLY'; mixn.inputs['Factor'].default_value = 1.0
r2 = wn.nodes.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position = 0.3; r2.color_ramp.elements[0].color = (0.3, 0.3, 0.3, 1); r2.color_ramp.elements[1].position = 0.7; r2.color_ramp.elements[1].color = (1.4, 1.4, 1.4, 1)
wn.links.new(wtc.outputs['Generated'], n1.inputs['Vector']); wn.links.new(wtc.outputs['Generated'], n2.inputs['Vector']); wn.links.new(n1.outputs['Fac'], r1.inputs['Fac']); wn.links.new(n2.outputs['Fac'], r2.inputs['Fac'])
wn.links.new(r1.outputs[0], mixn.inputs['A']); wn.links.new(r2.outputs[0], mixn.inputs['B'])
vs = wn.nodes.new('ShaderNodeTexVoronoi'); vs.voronoi_dimensions = '3D'; vs.feature = 'F1'; vs.inputs['Scale'].default_value = 260.0; vs.inputs['Randomness'].default_value = 1.0; wn.links.new(wtc.outputs['Generated'], vs.inputs['Vector'])
sr = wn.nodes.new('ShaderNodeValToRGB'); sr.color_ramp.elements[0].position = 0.0; sr.color_ramp.elements[0].color = (4, 4, 4, 1); sr.color_ramp.elements[1].position = 0.06; sr.color_ramp.elements[1].color = (0, 0, 0, 1); wn.links.new(vs.outputs['Distance'], sr.inputs['Fac'])
addn = wn.nodes.new('ShaderNodeMix'); addn.data_type = 'RGBA'; addn.blend_type = 'ADD'; addn.inputs['Factor'].default_value = 1.0; wn.links.new(mixn.outputs['Result'], addn.inputs['A']); wn.links.new(sr.outputs[0], addn.inputs['B'])
wn.links.new(addn.outputs['Result'], skybg.inputs['Color']); skybg.inputs['Strength'].default_value = 1.0
wn.links.new(lp.outputs['Is Camera Ray'], wm.inputs['Fac']); wn.links.new(fillbg.outputs[0], wm.inputs[1]); wn.links.new(skybg.outputs[0], wm.inputs[2]); wn.links.new(wm.outputs[0], wo.inputs[0])
sun = bpy.data.lights.new('key', 'SUN'); sun.energy = 16.0; sun.angle = math.radians(6)
so = bpy.data.objects.new('key', sun); scene.collection.objects.link(so)
# the key light from the upper left front of the view, as the node preview has it (0.45, 0.8, -0.35 in her units)
L = Vector(conv((0.45, 0.8, -0.35))); so.rotation_euler = L.to_track_quat('Z', 'Y').to_euler()
fill = bpy.data.lights.new('fill', 'AREA'); fill.energy = 22000; fill.size = 60; fill.color = (0.5, 0.7, 1.0)
fo = bpy.data.objects.new('fill', fill); scene.collection.objects.link(fo); fo.location = ctr + Vector((-60, 70, -40))
fo.rotation_euler = (ctr - fo.location).to_track_quat('-Z', 'Y').to_euler()
rim = bpy.data.lights.new('rim', 'AREA'); rim.energy = 30000; rim.size = 40; rim.color = (0.55, 0.8, 1.0)
ro = bpy.data.objects.new('rim', rim); scene.collection.objects.link(ro); ro.location = ctr + Vector(conv((60, 40, 70)))   # a cold light from behind and above the far side, so her edge stands off the dark
ro.rotation_euler = (ctr - ro.location).to_track_quat('-Z', 'Y').to_euler()
bayl = bpy.data.lights.new('bay', 'POINT'); bayl.energy = 60000; bayl.color = (1.0, 0.65, 0.25); bayl.shadow_soft_size = 3
bo = bpy.data.objects.new('bay', bayl); scene.collection.objects.link(bo); bo.location = Vector(conv((-72, -2, 0)))   # the bay's light spilling astern
scene.render.film_transparent = not sky

# ---- the camera: the node preview's three-quarter view, framed on the whole ship ----
eye0 = Vector(conv(tuple(float(v) for v in argv[argv.index('--eye') + 1:argv.index('--eye') + 4]) if '--eye' in argv else (-92, 66, -80))); tgt0 = Vector(conv((-2, 1, 0))); d = (eye0 - tgt0).normalized()
fov = 26.0; dist = rad / math.sin(math.radians(fov) / 2) * 0.68
cam = bpy.data.cameras.new('cam'); cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(fov)
co = bpy.data.objects.new('cam', cam); scene.collection.objects.link(co); co.location = ctr + d * dist
co.rotation_euler = (ctr - co.location).to_track_quat('-Z', 'Y').to_euler(); scene.camera = co

from bpy_extras.object_utils import world_to_camera_view
scene.render.resolution_x, scene.render.resolution_y = res; bpy.context.view_layer.update()
corners = [Vector(v) for G in groups.values() for v in G['v'][::9]]   # (a ninth of every vertex: the ship's real outline, not her box)
for it in range(6):   # the ship fills the frame: back off or come in until her projected box takes 92 percent of the width or 88 of the height, then centre it
    bpy.context.view_layer.update(); pts = [world_to_camera_view(scene, co, c) for c in corners]
    x0, x1, y0, y1 = min(p.x for p in pts), max(p.x for p in pts), min(p.y for p in pts), max(p.y for p in pts)
    k = max((x1 - x0) / 0.94, (y1 - y0) / 0.9); co.location = ctr + (co.location - ctr) * (1 + (k - 1) * 0.8)
    cam.shift_x += ((x0 + x1) / 2 - 0.5); cam.shift_y += ((y0 + y1) / 2 - 0.5) * (res[1] / res[0])
scene.render.engine = 'CYCLES'; scene.cycles.samples = samples; scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y = res; scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'; scene.render.image_settings.color_mode = 'RGBA'; scene.render.filepath = out
try:
    scene.view_settings.view_transform = 'AgX'; scene.view_settings.exposure = 0.9
    scene.view_settings.look = 'AgX - Medium High Contrast'
except Exception as e: print('view transform:', e)
bpy.ops.render.render(write_still=True)
print('rendered', design, '->', out)
