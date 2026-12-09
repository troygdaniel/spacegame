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
    slab('bayback', 0, y0 + 0.2, (zf + zt) / 2, hx * 2, 0.4, zt - zf, (1.0, 0.42, 0.1), 1.1)
    slab('bayroof', 0, y0 + 2.2, zt + 0.25, hx * 2 + 1.2, 4.4, 0.5, (0.08, 0.08, 0.09))
    for i in range(7):
        yy = y0 + 1.6 + i * 1.05
        for sg in (-1, 1): slab('guide', sg * (hx - 0.9), yy, zf + 0.05, 0.35, 0.35, 0.12, (1.0, 0.55, 0.12), 6)
        slab('guidec', 0, yy, zf + 0.04, 0.5, 0.18, 0.1, (0.45, 0.85, 1.0), 3)
    if '--fighter' in argv:
        before = set(bpy.data.objects.keys()); bpy.ops.import_scene.gltf(filepath=argv[argv.index('--fighter') + 1]); new = [bpy.data.objects[k] for k in bpy.data.objects.keys() if k not in before]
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
        pivot.location = Vector((0, (y0 + y1) / 2 + 0.3, zf)) - Vector((-ctrf[0] * k, ctrf[1] * k, mnf[2] * k)) * 0 + Vector((ctrf[0] * k * 0, 0, 0)) - Vector((0, 0, mnf[2] * k))
# deep burnt rust, matte: the model's base colour is multiplied darker and warmer, the shine and the metal turned down (Troy: keep the orange but much darker, less shine)
if '--rust' in argv:
    k = opt('--rust', 0.42)
    for m in bpy.data.materials:
        if not m.use_nodes: continue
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
cam = bpy.data.cameras.new('c'); cam.lens = 50; co = bpy.data.objects.new('c', cam); scene.collection.objects.link(co); scene.camera = co
d = rad * float(argv[argv.index("--dist") + 1]) if "--dist" in argv else rad * 3.9; r = math.radians; pos = ctr + Vector((d * math.cos(r(el)) * math.sin(r(az)), -d * math.cos(r(el)) * math.cos(r(az)), d * math.sin(r(el))))
aim = ctr + Vector((0, 0, rad * opt('--lift', 0))); co.location = pos; co.rotation_euler = (aim - pos).to_track_quat('-Z', 'Y').to_euler()
scene.render.engine = 'CYCLES'; scene.cycles.samples = samples; scene.cycles.use_denoising = True; scene.render.resolution_y = resh; scene.render.resolution_x = resh * 16 // 9
scene.view_settings.view_transform = 'AgX'; scene.view_settings.exposure = 0.1; scene.render.filepath = out; scene.render.image_settings.file_format = 'PNG'
bpy.context.view_layer.update()
from bpy_extras.object_utils import world_to_camera_view
pr = lambda v: world_to_camera_view(scene, co, Vector(v))
pv = pr((0, 50, 12)); cs = [pr((x, y, z)) for x in (mn[0], mx[0]) for y in (mn[1], mx[1]) for z in (mn[2], mx[2])]
print('PIVOT', round(pv[0], 4), round(1 - pv[1], 4), 'SHIPBOX', round(min(c[0] for c in cs), 4), round(1 - max(c[1] for c in cs), 4), round(max(c[0] for c in cs), 4), round(1 - min(c[1] for c in cs), 4))
bpy.ops.render.render(write_still=True); print('rendered', f, '->', out)
