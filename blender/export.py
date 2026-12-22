"""Rebuilds models/*.glb and the editable .blend. Run: python blender/export.py (needs `pip install bpy`)."""
import bpy,sys,os; here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here); import hero,kit
out=os.path.join(here,'..','models'); os.makedirs(out,exist_ok=True)
opt=dict(export_format='GLB',export_yup=True,export_apply=False,export_texcoords=False,export_cameras=False,export_lights=False,use_selection=False)
bpy.ops.wm.read_factory_settings(use_empty=True); hero.make(); bpy.context.scene.render.fps=24
bpy.ops.export_scene.gltf(filepath=os.path.join(out,'hero.glb'),export_animations=True,export_animation_mode='NLA_TRACKS',export_force_sampling=True,export_optimize_animation_size=True,**opt)
bpy.ops.wm.read_factory_settings(use_empty=True); kit.make(); bpy.ops.export_scene.gltf(filepath=os.path.join(out,'canyon.glb'),export_animations=False,**opt)
