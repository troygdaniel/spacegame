# A top-down sprite of one of Troy's picked GLB ships (not in the repo: ~/dev/spacegame-night/models/*.glb) in Blender, for the game's title picture.
#   blender -b -P tools/blender_sprite.py -- MODEL.glb OUT.png [--rot DEG] [--size PX] [--samples N] [--rust K]   a top-down sprite on a transparent ground, nose up after --rot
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
so.rotation_euler = (math.radians(30), 0, math.radians(20)); sun.energy = 4.5
fo.location = ctr + Vector((-60, 40, 80)); fo.rotation_euler = (ctr - fo.location).to_track_quat('-Z', 'Y').to_euler()
ro.location = ctr + Vector((50, -60, 70)); ro.rotation_euler = (ctr - ro.location).to_track_quat('-Z', 'Y').to_euler()
bayl.energy = 0
scene.render.film_transparent = True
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
rot = math.radians(opt('--rot', 0)); size = int(opt('--size', 512))
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; co = bpy.data.objects.new('c', cam); scene.collection.objects.link(co); scene.camera = co
cam.ortho_scale = max(mx[0] - mn[0], mx[1] - mn[1]) * 1.06 if abs(math.sin(rot)) < 0.5 else max(mx[0] - mn[0], mx[1] - mn[1]) * 1.06
co.location = ctr + Vector((0, 0, 200)); co.rotation_euler = (0, 0, rot)
scene.render.engine = 'CYCLES'; scene.cycles.samples = samples; scene.cycles.use_denoising = True; scene.render.resolution_x = scene.render.resolution_y = size
scene.view_settings.view_transform = 'AgX'; scene.view_settings.exposure = 0.1; scene.render.filepath = out; scene.render.image_settings.file_format = 'PNG'; scene.render.image_settings.color_mode = 'RGBA'
bpy.ops.render.render(write_still=True); print('rendered', f, '->', out)
