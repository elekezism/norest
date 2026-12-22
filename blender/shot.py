import bpy,sys,math; sys.path.insert(0,__file__.rsplit('/',1)[0]); import hero
from mathutils import Vector as V
def scene(sun=2.55,world='#dcc0cc',amb=.85):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=24; s.cycles.diffuse_bounces=1; s.cycles.use_denoising=True; s.view_settings.view_transform='Standard'; w=bpy.data.worlds.new('W'); s.world=w; w.use_nodes=True; b=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); b.inputs[0].default_value=hero.lin(world); b.inputs[1].default_value=amb
    l=bpy.data.lights.new('Sun','SUN'); l.energy=sun; l.color=(1,.93,.82); l.angle=.12; o=bpy.data.objects.new('Sun',l); s.collection.objects.link(o); o.rotation_euler=V((-.45,.75,-1)).to_track_quat('-Z','Y').to_euler(); return s
def camera(at,yaw,el,h,W,H,lens=70):
    s=bpy.context.scene; c=bpy.data.cameras.new('C'); o=bpy.data.objects.new('C',c); s.collection.objects.link(o); c.sensor_fit='VERTICAL'; c.sensor_height=24; c.lens=lens; d=h/2/(12/lens); a=V(at)
    o.location=a+V((-math.sin(yaw)*math.cos(el),-math.cos(yaw)*math.cos(el),math.sin(el)))*d; o.rotation_euler=(a-o.location).to_track_quat('-Z','Y').to_euler(); s.camera=o; s.render.resolution_x=W; s.render.resolution_y=H
if __name__=='__main__':
    out=sys.argv[1]; bpy.ops.wm.read_factory_settings(use_empty=True); o,m=hero.make(); s=scene(); s.render.film_transparent=False
    for x in m:
        if x.name in('Gem','Bag'): x.hide_render=True
    camera((-.12,0,.86),.12,.1,2.25,700,755)
    o.animation_data.action=bpy.data.actions['Climb']; s.frame_set(int(sys.argv[2]) if len(sys.argv)>2 else 1); s.render.filepath=out+'/pose.png'; bpy.ops.render.render(write_still=True)
    camera((-.1,-.05,1.45),.12,.08,.72,700,700); s.render.filepath=out+'/face.png'; bpy.ops.render.render(write_still=True)
