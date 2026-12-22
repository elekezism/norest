"""Stages the reference picture with the game's own models."""
import bpy,sys,math,random; sys.path.insert(0,__file__.rsplit('/',1)[0]); import hero,kit,shot
from mathutils import Vector as V
def put(n,x,y,z,rz=0,s=(1,1,1),like=None):
    src=bpy.data.objects[n]; o=bpy.data.objects.new(n+'_i',src.data); bpy.context.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(0,0,rz); o.scale=s if isinstance(s,tuple) else (s,)*3; return o
def main(out,W=702,H=755,save=None,samples=24,scale=200):
    bpy.ops.wm.read_factory_settings(use_empty=True); K=kit.make(); o,m=hero.make()
    for k in K: k.hide_render=True; k.hide_viewport=True; k.location=(0,40,0)
    for x in m:
        if x.name in('Gem','Bag'): x.hide_render=True; x.hide_viewport=True
    T,R=kit.T,kit.R; YAW,EL,HH,AT=.3,.15,2.42,V((.03,0,.9))
    for i in range(-7,20): put(f'Step{i%6}',i*T,0,i*R)
    dist=HH/2/(12/70); rt=V((math.cos(YAW),-math.sin(YAW),0)); fw=V((math.sin(YAW)*math.cos(EL),math.cos(YAW)*math.cos(EL),-math.sin(EL))); up=rt.cross(fw); cam=AT-fw*dist
    def at(px,py,y): # the point at depth y that lands on this pixel of the reference
        k=HH/H/dist; d=fw+rt*((px-W/2)*k)+up*((H/2-py)*k); return cam+d*((y-cam.y)/d.y)
    def cliff(x0,x1,top,y,deep,seed,cut=.6,z=-4,tp=.05):
        a,b=at(x0,top,y),at(x1,top,y); p=hero.Part(); kit.block(p,a.x,b.x,y,y+deep,z,(a.z+b.z)/2,random.Random(seed),.06,cut,(.12,.3),tp); p.build(f'C{seed}')
    for q in ((-40,62,190,1.15,1.4,1),(85,208,66,2.1,1.3,2),(105,330,318,1.5,1.0,33),(232,392,88,2.5,1.4,4),(398,540,60,2.7,1.5,5),(548,606,140,2.6,1.2,6),(-60,235,-60,3.7,1.6,7),(238,400,-40,4.1,1.6,38),(556,720,306,1.35,1.2,9),(632,760,92,3.4,1.2,10),(380,460,45,3.8,1.0,11)): cliff(*q)
    c=at(300,76,2.9); put('Curly',c.x,c.y,c.z,.1,.62); c=at(585,128,3.0); put('Cactus0',c.x,c.y,c.z,.2,.5)
    for q in ((90,692,-1.0),(28,700,-1.05)): c=at(*q); put('Cactus1',c.x,c.y,c.z-.03,.35,.36)
    c=at(586,92,5.2); put('Pillar',c.x,c.y,c.z,.12,.9); c=at(425,50,5.6); put('Pillar',c.x,c.y,c.z-.2,.12,.9)
    # an upper flight in the distance
    a=at(600,300,2.9)
    for i in range(9): put(f'Step{(i+2)%6}',a.x+i*.27,a.y+i*.18,a.z+i*.135,.5,(.8,.7,.7))
    put('Brick',.98,.5,.4,.4); put('Brick',1.32,.3,.6,-.2)
    for x0,x1,t,y,s_ in ((-30,190,700,-1.9,21),(600,760,545,-1.75,22),(560,720,735,-2.3,23)): cliff(x0,x1,t,y,.75,s_,.7)
    o.location=(0,-.12,0); o.animation_data.action=bpy.data.actions['Climb']
    s=shot.scene(); s.frame_set(1); s.cycles.samples=samples; w=s.world.node_tree
    sky=next(n for n in w.nodes if n.type=='BACKGROUND'); lp=w.nodes.new('ShaderNodeLightPath'); b2=w.nodes.new('ShaderNodeBackground'); b2.inputs[0].default_value=hero.lin('#c6e2e4'); mx=w.nodes.new('ShaderNodeMixShader'); out_=next(n for n in w.nodes if n.type=='OUTPUT_WORLD'); w.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]); w.links.new(sky.outputs[0],mx.inputs[1]); w.links.new(b2.outputs[0],mx.inputs[2]); w.links.new(mx.outputs[0],out_.inputs[0])
    shot.camera(AT,YAW,EL,HH,W,H); s.render.resolution_percentage=scale; s.render.filepath=out; bpy.ops.render.render(write_still=True)
    if save: bpy.ops.wm.save_as_mainfile(filepath=save)
if __name__=='__main__': main(sys.argv[1],save=sys.argv[2] if len(sys.argv)>2 else None)
