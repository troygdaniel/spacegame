# Renders one of Troy's picked GLB ships (not in the repo: ~/dev/spacegame-night/models/*.glb) in Blender, for the game's title picture.
#   blender -b -P tools/blender_glb.py -- MODEL.glb OUT.png [--az 145] [--el 20] [--res H] [--samples N] [--bay]
import bpy, sys, math
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
f, out = argv[0], argv[1]
opt = lambda k, d: float(argv[argv.index(k) + 1]) if k in argv else d
az, el, resh, samples = opt('--az', 145), opt('--el', 20), int(opt('--res', 900)), int(opt('--samples', 64))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=f)
scene = bpy.context.scene; conv = lambda v: v; sky = True
mn = Vector((1e9,) * 3); mx = Vector((-1e9,) * 3)
for o in scene.objects:
    if o.type == 'MESH':
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            for k in range(3): mn[k] = min(mn[k], w[k]); mx[k] = max(mx[k], w[k])
ctr = (mn + mx) / 2; rad = (mx - mn).length / 2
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
# model axes (Blender): bow at low y, stern (the two engine pods and the dock) at high y, up is z, width is x
so.rotation_euler = (math.radians(48), 0, math.radians(35)); sun.energy = 5.0
fo.location = ctr + Vector((60, 90, 30)); fo.rotation_euler = (ctr - fo.location).to_track_quat('-Z', 'Y').to_euler()
ro.location = ctr + Vector((-50, 70, 60)); ro.rotation_euler = (ctr - ro.location).to_track_quat('-Z', 'Y').to_euler()
bo.location = Vector((0, mx[1] + 10, 6)); bayl.energy = 9000
if '--bay' in argv:   # the dock: a dark frame and a warm lit opening in the stern face of the cargo section, between the two engine pods
    def box(name, cx, cy, cz, sx, sy, sz, col, em=0):
        bpy.ops.mesh.primitive_cube_add(location=(cx, cy, cz)); b = bpy.context.object; b.name = name; b.scale = (sx / 2, sy / 2, sz / 2)
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
        if em: [nt.nodes.remove(n) for n in list(nt.nodes)]; e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*col, 1); e.inputs['Strength'].default_value = em; o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0])
        else: nt.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*col, 1); nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.8
        b.data.materials.append(m)
    y = 78.6; box('bayframe', 0, y, 4.6, 14.4, 0.5, 8.8, (0.05, 0.05, 0.06)); box('baylit', 0, y + 0.3, 4.4, 12.0, 0.2, 6.6, (1.0, 0.45, 0.12), 0.6)


FIGHTER_MATS = set()
if '--bay2' in argv:   # the dock as a real bay between the two rear pods: a floor with amber guide lights, two walls, a lit back, and a fighter standing inside (the fighter's model is argv --fighter FILE.glb)
    def slab(name, cx, cy, cz, sx, sy, sz, col, em=0):
        bpy.ops.mesh.primitive_cube_add(location=(cx, cy, cz)); b = bpy.context.object; b.name = name; b.scale = (sx / 2, sy / 2, sz / 2)
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
        if em: [nt.nodes.remove(n) for n in list(nt.nodes)]; e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*col, 1); e.inputs['Strength'].default_value = em; o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0])
        else: bsd = nt.nodes['Principled BSDF']; bsd.inputs['Base Color'].default_value = (*col, 1); bsd.inputs['Roughness'].default_value = 0.85; bsd.inputs['Metallic'].default_value = 0.2
        b.data.materials.append(m); return b
    y0, y1, zf, zt, hx = 78.3, 87.0, 1.0, 10.0, 6.6
    slab('bayfloor', 0, (y0 + y1) / 2, zf - 0.25, hx * 2, y1 - y0, 0.5, (0.07, 0.07, 0.08))
    for sg in (-1, 1): slab('baywall', sg * (hx + 0.3), (y0 + y1) / 2, (zf + zt) / 2, 0.6, y1 - y0, zt - zf, (0.10, 0.10, 0.11))
    slab('bayback', 0, y0 + 0.2, (zf + zt) / 2, hx * 2, 0.4, zt - zf, (0.05, 0.05, 0.06))
    for i in range(-3, 4):
        for jz in (0, 1):
            if (i + jz) % 3 == 1: continue
            slab('glow', i * 1.7 + 0.57, y0 + 0.3, zf + 2.3 + jz * 3.6, 1.05, 0.2, 2.2, (1.0, 0.45, 0.12), 1.4)
    slab('bayroof', 0, y0 + 2.2, zt + 0.25, hx * 2 + 1.2, 4.4, 0.5, (0.08, 0.08, 0.09))
    for i in range(7):
        yy = y0 + 1.6 + i * 1.05
        for sg in (-1, 1): slab('guide', sg * (hx - 0.9), yy, zf + 0.05, 0.35, 0.35, 0.12, (1.0, 0.55, 0.12), 6)
        slab('guidec', 0, yy, zf + 0.04, 0.5, 0.18, 0.1, (0.45, 0.85, 1.0), 3)

    # the back wall and the walls: ribs, a conduit, crates, a console with lit screens, lamps, two people in orange
    for i in range(-5, 6):
        slab('rib', i * 1.15, y0 + 0.55, (zf + zt) / 2, 0.42, 0.5, zt - zf - 0.4, (0.06, 0.06, 0.07))
    for j in range(3): slab('ribh', 0, y0 + 0.62, zf + 1.6 + j * 2.9, hx * 2 - 0.6, 0.3, 0.3, (0.12, 0.10, 0.09))
    cond = slab('conduit', 0, y0 + 0.95, zt - 0.6, hx * 2 - 1.0, 0.42, 0.42, (0.30, 0.20, 0.12))
    for sg in (-1, 1):
        for i in range(5):
            slab('lamp', sg * (hx - 0.1), y0 + 1.5 + i * 1.7, zt - 0.7, 0.3, 0.55, 0.28, (1.0, 0.86, 0.6), 7)
    slab('console', hx - 1.0, y0 + 2.9, zf + 1.1, 1.1, 1.6, 1.8, (0.07, 0.07, 0.08)); slab('screen', hx - 1.58, y0 + 2.9, zf + 1.7, 0.1, 1.2, 0.8, (0.35, 0.8, 1.0), 4)
    def person(x, y, rot, col):   # a small dark silhouette: legs, body, head, one colour, no shine (Troy: not toy figures)
        d = (0.02, 0.02, 0.025)
        slab('legs', x, y, zf + 0.42, 0.34, 0.2, 0.84, d); slab('torso', x, y, zf + 1.1, 0.46, 0.26, 0.6, d)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.17, location=(x, y, zf + 1.55)); h = bpy.context.object; hm = bpy.data.materials.new('head'); hm.use_nodes = True; hm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*d, 1); h.data.materials.append(hm)
    person(-2.4, y0 + 1.3, 0, None); person(2.9, y0 + 1.9, 0, None); person(0.6, y0 + 1.0, 0, None)
    # crates roughed up: straps, corner plates, stencil bands, scuffed lids, different sizes
    import random; rnd = random.Random(7)
    for sg in (-1, 1):
        for k in range(5):
            cx = sg * (hx - 0.9 - rnd.random() * 1.4); cy = y0 + 1.0 + k * 1.15 + rnd.random() * 0.4; sz = 0.8 + rnd.random() * 0.9
            col = [(0.20, 0.13, 0.08), (0.12, 0.13, 0.15), (0.25, 0.18, 0.08), (0.10, 0.12, 0.10)][rnd.randrange(4)]
            slab('c', cx, cy, zf + sz / 2, sz * 1.1, sz, sz, col)
            slab('strap', cx, cy, zf + sz / 2, sz * 1.14, 0.16, sz * 1.04, (0.05, 0.05, 0.05)); slab('strap2', cx, cy, zf + sz / 2, 0.16, sz * 1.04, sz * 1.04, (0.05, 0.05, 0.05))
            slab('plate', cx + sz * 0.5, cy + sz * 0.5, zf + sz, 0.3, 0.3, 0.12, (0.32, 0.30, 0.26))
            if rnd.random() < 0.5: slab('band', cx, cy - sz * 0.52, zf + sz * 0.6, sz * 0.8, 0.05, 0.22, (0.8, 0.55, 0.12))
    if '--fighter' in argv:
        before = set(bpy.data.objects.keys()); bpy.ops.import_scene.gltf(filepath=argv[argv.index('--fighter') + 1]); new = [bpy.data.objects[k] for k in bpy.data.objects.keys() if k not in before]
        FIGHTER_MATS.update(sl.material.name for o in new for sl in o.material_slots if sl.material)
        mnf = Vector((1e9,) * 3); mxf = Vector((-1e9,) * 3)
        for o in new:
            if o.type == 'MESH':
                for c in o.bound_box:
                    w = o.matrix_world @ Vector(c)
                    for k in range(3): mnf[k] = min(mnf[k], w[k]); mxf[k] = max(mxf[k], w[k])
        ext = max(mxf[0] - mnf[0], mxf[1] - mnf[1]); k = 10.5 / ext; ctrf = (mnf + mxf) / 2
        pivot = bpy.data.objects.new('fpivot', None); scene.collection.objects.link(pivot)
        for o in new:
            if o.parent is None: o.parent = pivot
        pivot.scale = (k, k, k); pivot.rotation_euler = (0, 0, math.pi)   # nose out of the bay (the model's nose is toward -y)
        fy = opt('--fy', (y0 + y1) / 2 + 0.3); fz = opt('--fz', 0.0); pivot.rotation_euler = (0, 0, math.pi if '--fback' not in argv else 0); pivot.location = Vector((opt('--fx', 0.0), fy, zf + fz - mnf[2] * k))
# deep burnt rust, matte: the model's base colour is multiplied darker and warmer, the shine and the metal turned down (Troy: keep the orange but much darker, less shine)
if '--rust' in argv:
    k = opt('--rust', 0.42)
    for m in bpy.data.materials:
        if not m.use_nodes or m.name in FIGHTER_MATS: continue
        nt = m.node_tree
        for bs in [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED']:
            bc = bs.inputs['Base Color']
            mx_ = nt.nodes.new('ShaderNodeMix'); mx_.data_type = 'RGBA'; mx_.blend_type = 'MULTIPLY'; mx_.inputs['Factor'].default_value = 1.0; mx_.inputs['B'].default_value = (k, k * 0.82, k * 0.74, 1)
            if bc.links: src = bc.links[0].from_socket; nt.links.new(src, mx_.inputs['A'])
            else: mx_.inputs['A'].default_value = bc.default_value
            nt.links.new(mx_.outputs['Result'], bc)
            for nm, v in (('Roughness', 0.88), ('Metallic', 0.08)):
                sk = bs.inputs[nm]
                for l in list(sk.links): nt.links.remove(l)
                sk.default_value = v
            for nm in ('Specular IOR Level', 'Specular'):
                if nm in bs.inputs: bs.inputs[nm].default_value = 0.15
if '--only-fighter' in argv:   # a sprite: only the fighter is drawn (transparent ground), the same camera and lights
    keep = set(o.name for o in new) | {'fpivot'}
    for o in scene.objects:
        if o.type in ('MESH',) and o.name not in keep: o.hide_render = True
    scene.render.film_transparent = True
cam = bpy.data.cameras.new('c'); cam.lens = 50; co = bpy.data.objects.new('c', cam); scene.collection.objects.link(co); scene.camera = co
d = rad * float(argv[argv.index("--dist") + 1]) if "--dist" in argv else rad * 3.9; r = math.radians; pos = ctr + Vector((d * math.cos(r(el)) * math.sin(r(az)), -d * math.cos(r(el)) * math.cos(r(az)), d * math.sin(r(el))))
aim = (Vector([float(v) for v in argv[argv.index('--aim') + 1:argv.index('--aim') + 4]]) if '--aim' in argv else ctr) + Vector((0, 0, rad * opt('--lift', 0))); co.location = pos; co.rotation_euler = (aim - pos).to_track_quat('-Z', 'Y').to_euler()
scene.render.engine = 'CYCLES'; scene.cycles.samples = samples; scene.cycles.use_denoising = True; scene.render.resolution_y = resh; scene.render.resolution_x = resh * 16 // 9
scene.view_settings.view_transform = 'AgX'; scene.view_settings.exposure = 0.1; scene.render.filepath = out; scene.render.image_settings.file_format = 'PNG'

if '--only-fighter' in argv:   # the sprite is cropped by the camera's border to the fighter, and the path of the fighter (where its origin and its width are on the picture, at a few y) is printed for the game
    import json
    bpy.context.view_layer.update()
    from bpy_extras.object_utils import world_to_camera_view as _w2c
    _pr = lambda v: _w2c(scene, co, Vector(v))
    pts = []
    for o in new:
        if o.type == 'MESH':
            for c in o.bound_box:
                q = _pr(o.matrix_world @ Vector(c)); pts.append((q[0], 1 - q[1]))
    u0, v0, u1, v1 = min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts)
    pad = 0.01; u0, v0, u1, v1 = max(0, u0 - pad), max(0, v0 - pad), min(1, u1 + pad), min(1, v1 + pad)
    scene.render.use_border = True; scene.render.use_crop_to_border = True
    scene.render.border_min_x, scene.render.border_max_x, scene.render.border_min_y, scene.render.border_max_y = u0, u1, 1 - v1, 1 - v0
    pv = _pr(pivot.location); path = []
    for yy, zz in [(78.5, 1.2), (83.0, 1.2), (87.0, 1.2), (95.0, 2.4), (110.0, 5.0), (130.0, 9.0), (160.0, 14.0)]:
        a = _pr((0, yy, zf + zz)); wl = _pr((-5.5, yy, zf + zz)); wr = _pr((5.5, yy, zf + zz)); path.append([yy, round(a[0], 4), round(1 - a[1], 4), round(abs(wr[0] - wl[0]), 4)])
    print('SPRITEJSON', json.dumps({ 'crop': [round(u0, 4), round(v0, 4), round(u1, 4), round(v1, 4)], 'pivot': [round(pv[0], 4), round(1 - pv[1], 4)], 'path': path, 'aspect': [scene.render.resolution_x, scene.render.resolution_y] }))
bpy.context.view_layer.update()
from bpy_extras.object_utils import world_to_camera_view
pr = lambda v: world_to_camera_view(scene, co, Vector(v))
pv = pr((0, 50, 12)); cs = [pr((x, y, z)) for x in (mn[0], mx[0]) for y in (mn[1], mx[1]) for z in (mn[2], mx[2])]
print('PIVOT', round(pv[0], 4), round(1 - pv[1], 4), 'SHIPBOX', round(min(c[0] for c in cs), 4), round(1 - max(c[1] for c in cs), 4), round(max(c[0] for c in cs), 4), round(1 - min(c[1] for c in cs), 4))
bpy.ops.render.render(write_still=True); print('rendered', f, '->', out)
