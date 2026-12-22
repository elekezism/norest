"""Models, rigs and animates the hero. X is forward, Z is up, -Y faces the camera."""
import bpy, bmesh, math, random
from mathutils import Vector as V, Matrix as M, Quaternion as Q
pi,sin,cos=math.pi,math.sin,math.cos
COL=dict(Tunic='#427f9a',Cape='#c9553d',Cowl='#cf5c43',Skin='#f0b48c',Hair='#6a5846',Beard='#5d4a3b',Pants='#363a47',Boots='#584439',Cuff='#75604f',Leather='#5a4138',Pouch='#80604c',Brace='#6d5243',Staff='#6b4f43',StaffBand='#b08a68',Eye='#2b2026',EyeWhite='#f6e6d8',Lip='#b06a55',Sole='#33262a',Buckle='#b98a4c',Gem='#8fd6e2',Bag='#94694a',BagTop='#cfa678')
def lin(h): return [((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (1,3,5))]+[1]
def material(n,h=None):
    m=bpy.data.materials.get(n)
    if not m:
        m=bpy.data.materials.new(n); m.use_nodes=True; b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=lin(h or COL[n]); b.inputs['Roughness'].default_value=.95
        b.inputs['Specular IOR Level'].default_value=.15; m.use_backface_culling=False
    return m

class Part:
    """Collects faces from hulls, rings and sheets, each with a material and bone weights."""
    def __init__(s): s.v=[];s.f=[];s.m=[];s.w=[];s.mats=[]
    def mi(s,n):
        if n not in s.mats: s.mats.append(n)
        return s.mats.index(n)
    def add(s,vs,fs,mat,wt):
        o=len(s.v); s.v+=[V(p) for p in vs]; s.w+=[wt(V(p)) if callable(wt) else {wt:1} for p in vs]
        for f in fs: s.f.append([o+i for i in f]); s.m.append(s.mi(mat))
    def hull(s,pts,mat,wt,mirror=False):
        pts=[V(p) for p in pts]; pts+= [V((p.x,-p.y,p.z)) for p in pts if abs(p.y)>1e-5] if mirror else []
        b=bmesh.new(); [b.verts.new(p) for p in pts]; r=bmesh.ops.convex_hull(b,input=b.verts); bmesh.ops.delete(b,geom=[g for g in set(r['geom_interior']+r['geom_unused']) if isinstance(g,bmesh.types.BMVert)],context='VERTS')
        bmesh.ops.dissolve_limit(b,angle_limit=.03,verts=b.verts,edges=b.edges); b.verts.index_update(); s.add([v.co.copy() for v in b.verts],[[v.index for v in f.verts] for f in b.faces],mat,wt); b.free()
    def loft(s,rings,mat,wt,n=8,a0=0,jit=0,seed=1,cap=True):
        """rings: (centre xyz, rx, ry[, tilt about y])"""
        r=random.Random(seed); vs=[];fs=[]
        for g in rings:
            c=V(g[0]); t=g[3] if len(g)>3 else 0
            for i in range(n):
                a=a0+i/n*2*pi; p=V((cos(a)*g[1],sin(a)*g[2],0)); p.rotate(M.Rotation(t,3,'Y')); vs.append(c+p+V((r.uniform(-jit,jit),r.uniform(-jit,jit),r.uniform(-jit,jit))))
        for k in range(len(rings)-1):
            for i in range(n):
                j=(i+1)%n; q=[k*n+i,k*n+j,k*n+n+j,k*n+n+i]
                fs+= [[q[0],q[1],q[2]],[q[0],q[2],q[3]]] if (i+k)%2 else [[q[0],q[1],q[3]],[q[1],q[2],q[3]]]
        if cap: fs+=[list(range(n))[::-1],[len(vs)-n+i for i in range(n)]]
        s.add(vs,fs,mat,wt)
    def build(s,name,arm=None):
        me=bpy.data.meshes.new(name); me.from_pydata(s.v,[],s.f); [me.materials.append(material(m)) for m in s.mats]
        for p,m in zip(me.polygons,s.m): p.material_index=m; p.use_smooth=False
        o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
        b=bmesh.new(); b.from_mesh(me)
        if name!='Cape': bmesh.ops.recalc_face_normals(b,faces=b.faces)
        b.to_mesh(me); b.free()
        if arm:
            for i,w in enumerate(s.w):
                t=sum(w.values())
                for k,x in w.items():
                    if x>0: (o.vertex_groups.get(k) or o.vertex_groups.new(name=k)).add([i],x/t,'REPLACE')
            o.parent=arm; o.modifiers.new('Armature','ARMATURE').object=arm
        return o

HIP,KNEE,ANK,SH,EL,WR=.86,.485,.115,1.34,1.075,.83
SY,HY=.205,.098
S=[('R',-1),('L',1)]
BONES=[('root',(0,0,0),(0,0,.2),None),('hips',(0,0,HIP+.02),(0,0,1.0),'root'),('spine',(0,0,1.02),(0,0,1.36),'hips'),('head',(0,0,1.43),(0,0,1.8),'spine')]
for s,y in S: BONES+=[(f'thigh.{s}',(0,y*HY,HIP),(0,y*HY,KNEE),'hips'),(f'shin.{s}',(0,y*HY,KNEE),(0,y*HY,ANK),f'thigh.{s}'),(f'foot.{s}',(0,y*HY,ANK),(.18,y*HY,.03),f'shin.{s}'),(f'arm.{s}',(0,y*SY,SH),(0,y*SY,EL),'spine'),(f'fore.{s}',(0,y*SY,EL),(0,y*SY,WR),f'arm.{s}'),(f'hand.{s}',(0,y*SY,WR),(0,y*SY,WR-.1),f'fore.{s}')]
CL=.265
for i in range(4): BONES.append((f'cape.{i+1}',(-.17,0,1.36-i*CL),(-.17,0,1.36-(i+1)*CL),'spine' if i==0 else f'cape.{i}'))
BONES.append(('staff',(.6,-.3,0),(.6,-.3,1.6),'root'))

def smooth(a,b,x): t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t)
def model(arm):
    P=[]
    def part(n):
        p=Part(); P.append((n,p)); return p
    # ---- tunic, belt, pouch
    def tw(p):
        k=smooth(.95,.74,p.z); side='R' if p.y<0 else 'L'; a=smooth(0,.09,abs(p.y))
        if p.z>1.0: q=smooth(1.0,1.14,p.z); return {'spine':q+1e-4,'hips':1-q+1e-4}
        return {'hips':1-k*.72,f'thigh.{side}':k*.72*(.5+.5*a),f"thigh.{'L' if side=='R' else 'R'}":k*.72*(.5-.5*a)+1e-4}
    t=part('Tunic')
    t.loft([((.005,0,.67),.215,.25),((0,0,.80),.195,.235),((0,0,.93),.165,.21),((0,0,1.03),.145,.185),((.01,0,1.13),.16,.205),((.02,0,1.25),.175,.225),((.005,0,1.36),.13,.2),((0,0,1.42),.075,.09)],'Tunic',tw,n=10,a0=pi/10,jit=.008,seed=4)
    b=part('Belt'); bw=lambda p:{'hips':.6,'spine':.4}
    b.loft([((0,0,.992),.166,.207),((0,0,1.045),.158,.198)],'Leather',bw,n=10,a0=pi/10,seed=4)
    b.hull([(x,y,z) for x in(.15,.178) for y in(-.04,.04) for z in(.985,1.05)],'Buckle',bw)
    pc=V((.055,-.232,.92)); b.hull([pc+V(p) for p in [(-.07,.03,-.085),(.07,.03,-.085),(-.06,-.035,-.08),(.06,-.035,-.08),(-.075,.03,.06),(.075,.03,.06),(-.065,-.035,.04),(.065,-.035,.04)]],'Pouch',bw)
    b.hull([pc+V(p) for p in [(-.082,.03,.075),(.082,.03,.075),(-.074,-.047,.055),(.074,-.047,.055),(-.074,-.05,.0),(.074,-.05,.0),(0,-.052,-.035),(0,-.036,-.035),(-.07,-.03,.0),(.07,-.03,.0)]],'Leather',bw)
    b.hull([pc+V((x,-.054+d,z)) for x in(-.011,.011) for d in(0,.01) for z in(-.03,-.008)],'Buckle',bw)
    # ---- cowl: a bunched hood round the shoulders, dipping at the chest
    c=part('Cowl'); r=random.Random(9); n=11
    def ring(z,rx,ry,dx,dip,j): return [V((dx+cos(a)*rx,sin(a)*ry,z-dip*max(0,cos(a))**1.5+.02*max(0,-cos(a))))+V([r.uniform(-j,j) for _ in range(3)]) for a in [i/n*2*pi for i in range(n)]]
    R=[ring(1.275,.2,.285,.0,.07,.014),ring(1.35,.225,.287,.0,.05,.012),ring(1.42,.205,.245,-.012,.04,.016),ring(1.445,.165,.185,-.015,.035,.01),ring(1.5,.17,.178,-.015,.045,.014),ring(1.535,.13,.14,-.02,.05,.01),ring(1.47,.08,.09,-.01,.05,.004)]
    vs=sum(R,[]); fs=[]
    for k in range(6):
        for i in range(n):
            j=(i+1)%n; a,bb,cc,d=k*n+i,k*n+j,k*n+n+j,k*n+n+i; fs+=[[a,bb,cc],[a,cc,d]] if (i*3+k)%2 else [[a,bb,d],[bb,cc,d]]
    c.add(vs,fs,'Cowl','spine')
    c.hull([(-.13,-.13,1.45),(-.13,.13,1.45),(-.235,-.1,1.41),(-.235,.1,1.41),(-.225,-.08,1.33),(-.225,.08,1.33),(-.2,-.17,1.38),(-.2,.17,1.38),(-.19,-.08,1.53),(-.19,.08,1.53),(-.1,-.1,1.52),(-.1,.1,1.52)],'Cowl','spine')
    # ---- cape sheet, four bones long
    k=part('Cape'); rows,cols=9,6; vs=[];fs=[]; r=random.Random(3)
    for i in range(rows):
        v=i/(rows-1)
        for j in range(cols):
            u=j/(cols-1)*2-1; w=.2+.09*v; fold=.04*(1 if j%2 else -1)*(.35+v); edge=-.05*(abs(u)**3)*(1-v)
            vs.append((-.185-fold+.13*(abs(u)**2)*(1-v)+r.uniform(-.008,.008),u*w,1.385-v*1.06-(0 if i<rows-1 else (.03 if j%2 else -.02)-.1*u)+edge))
    for i in range(rows-1):
        for j in range(cols-1):
            a,bb,cc,d=i*cols+j,i*cols+j+1,i*cols+cols+j+1,i*cols+cols+j; fs+=[[a,bb,cc],[a,cc,d]] if (i+j)%2 else [[a,bb,d],[bb,cc,d]]
    def cw(p):
        q=max(0,(1.36-p.z)/CL); i=min(3,int(q)); f=q-i; w={f'cape.{i+1}':1}
        if p.z>1.33: return {'spine':.8,'cape.1':.2}
        if f<.35 and i>0: w={f'cape.{i+1}':.5+f/.7,f'cape.{i}':.5-f/.7}
        elif f>.65 and i<3: w={f'cape.{i+1}':.5+(1-f)/.7,f'cape.{i+2}':.5-(1-f)/.7}
        return w
    k.add(vs,fs,'Cape',cw)
    # ---- head
    h=part('Head'); H=lambda pts:[(x+.025,y,z+1.455) for x,y,z in pts]
    h.loft([((-.01,0,1.36),.062,.066),((.005,0,1.52),.058,.064)],'Skin','head',n=7)
    h.hull(H([(.092,.022,.0),(.05,.058,.0),(-.03,.06,.03),(.112,.024,.08),(.1,.05,.085),(.108,.028,.125),(.088,.066,.135),(.03,.087,.11),(-.05,.088,.12),(.092,.05,.17),(.062,.084,.17),(.106,.03,.24),(.085,.062,.235),(.03,.088,.24),(-.06,.085,.25),(.09,.03,.29),(-.1,.05,.12),(-.12,.04,.22)]),'Skin','head',mirror=True)
    # brow ridge and nose give the face its planes
    h.hull(H([(.118,.012,.208),(.112,.062,.206),(.088,.08,.205),(.106,.014,.232),(.1,.062,.23),(.09,.012,.19),(.085,.062,.19)]),'Skin','head',mirror=True)
    h.hull(H([(.108,.011,.205),(.1,.014,.2),(.139,.011,.128),(.145,0,.136),(.128,0,.2),(.13,.018,.119),(.106,.028,.12),(.1,.012,.112),(.133,0,.112)]),'Skin','head',mirror=True)
    for y in (1,-1):
        E=lambda pts:H([(a,y*b,c) for a,b,c in pts])
        h.hull(E([(.111,.03,.17),(.1,.068,.168),(.111,.032,.186),(.1,.066,.185),(.08,.04,.18)]),'EyeWhite','head')
        h.hull(E([(.1125,.04,.169),(.107,.056,.168),(.1135,.04,.188),(.107,.056,.187),(.085,.05,.18)]),'Eye','head')
        h.hull(E([(.123,.016,.186),(.121,.016,.2),(.121,.045,.19),(.117,.045,.208),(.1,.082,.186),(.096,.082,.198),(.09,.03,.205)]),'Hair','head')
        h.hull(E([(-.005,.085,.115),(.022,.088,.13),(.024,.095,.17),(.005,.098,.192),(-.026,.108,.187),(-.03,.105,.15),(-.012,.09,.115)]),'Skin','head')
        # sideburn down into the jaw
        h.hull(E([(.045,.084,.22),(.02,.089,.225),(.052,.084,.12),(.012,.09,.115),(.045,.097,.1),(.0,.095,.17),(.05,.093,.18),(-.005,.088,.09)]),'Beard','head')
    h.hull(H([(.05,.09,.115),(.0,.09,.115),(-.02,.075,.06),(.09,.062,.092),(.03,.085,.03),(.0,.07,.02),(.1,.055,.04),(.085,.045,-.045),(.04,.06,-.03),(.128,.022,.045),(.12,.02,-.055),(.1,.015,-.075),(.05,.02,-.06),(.12,.03,.075),(.1,0,-.08)]),'Beard','head',mirror=True)
    h.hull(H([(.13,.008,.112),(.137,0,.096),(.124,.036,.098),(.106,.062,.072),(.128,.03,.084),(.108,.058,.09),(.1,.02,.1)]),'Beard','head',mirror=True)
    h.hull(H([(.128,.022,.083),(.133,0,.087),(.13,.02,.073),(.134,0,.072),(.1,0,.08)]),'Lip','head',mirror=True)
    # hair: shaved sides, back, and a swept top that juts over the forehead
    h.hull(H([(.05,.088,.235),(.045,.095,.285),(-.03,.103,.21),(-.02,.106,.28),(-.09,.088,.13),(-.1,.092,.27),(-.135,.045,.15),(-.148,.045,.26),(-.105,.05,.055),(-.06,.075,.08),(-.05,.075,.32)]),'Hair','head',mirror=True)
    h.hull(H([(.075,.07,.245),(.05,.09,.27),(.12,.05,.275),(.142,.03,.292),(.138,.02,.318),(.09,.06,.335),(.03,.085,.31),(.03,.05,.358),(-.06,.055,.345),(-.13,.04,.29),(-.1,.075,.29),(.1,.03,.25)]),'Hair','head',mirror=True)
    h.hull(H([(.15,-.055,.288),(.158,.02,.3),(.15,.03,.32),(.13,-.06,.318),(.06,-.055,.36),(.05,.03,.372),(-.04,.0,.362),(-.03,-.05,.35),(.1,-.065,.288),(.1,.02,.3)]),'Hair','head')
    # ---- legs
    for s,y in S:
        l=part('Leg.'+s); yy=y*HY
        def lw(p,s=s): k=smooth(KNEE+.07,KNEE-.07,p.z); return {f'thigh.{s}':1-k+1e-4,f'shin.{s}':k+1e-4}
        l.loft([((0,yy,.2),.052,.05),((-.015,yy,.33),.072,.066),((-.012,yy,.41),.07,.064),((.012,yy,.47),.07,.062),((.014,yy,.51),.075,.066),((.008,yy,.6),.083,.076),((0,yy,.74),.098,.09),((0,yy*.95,.88),.105,.095)],'Pants',lw,n=8,a0=pi/8,jit=.005,seed=5)
        sh=f'shin.{s}'; ft=f'foot.{s}'
        l.loft([((0,yy,.27),.073,.069),((.0,yy,.35),.09,.083),((.0,yy,.362),.08,.074)],'Cuff',sh,n=8,a0=pi/8,jit=.006,seed=6)
        def bt(p,s=s): k=smooth(.17,.1,p.z); return {f'shin.{s}':1-k+1e-4,f'foot.{s}':k+1e-4}
        l.loft([((-.005,yy,.04),.066,.054),((-.004,yy,.12),.064,.054),((0,yy,.18),.06,.056),((0,yy,.29),.066,.062)],'Boots',bt,n=8,a0=pi/8)
        l.hull([(-.07,yy+a*.045,.03) for a in(-1,1)]+[(-.062,yy+a*.04,.13) for a in(-1,1)]+[(.05,yy+a*.045,.145) for a in(-1,1)]+[(.11,yy+a*.052,.095) for a in(-1,1)]+[(.18,yy+a*.044,.07) for a in(-1,1)]+[(.205,yy+a*.026,.03) for a in(-1,1)]+[(.11,yy+a*.057,.03) for a in(-1,1)],'Boots',ft)
        l.hull([(-.077,yy+a*.045,z) for a in(-1,1) for z in(0,.034)]+[(.118,yy+a*.062,z) for a in(-1,1) for z in(0,.034)]+[(.212,yy+a*.03,z) for a in(-1,1) for z in(.004,.036)],'Sole',ft)
    # ---- arms
    for s,y in S:
        a=part('Arm.'+s); yy=y*SY; u,f,hd=f'arm.{s}',f'fore.{s}',f'hand.{s}'
        def aw(p,s=s): k=smooth(EL+.06,EL-.06,p.z); return {f'arm.{s}':1-k+1e-4,f'fore.{s}':k+1e-4}
        a.loft([((0,yy,1.01),.058,.056),((0,yy,1.075),.07,.064),((.0,yy,1.16),.078,.072),((0,yy,1.28),.086,.078),((0,yy*.97,1.36),.075,.066),((0,yy*.9,1.395),.04,.04)],'Tunic',aw,n=8,a0=pi/8,jit=.006,seed=7)
        a.loft([((0,yy,.84),.045,.042),((0,yy,.86),.048,.045),((0,yy,.98),.062,.058),((0,yy,1.035),.068,.063)],'Brace',f,n=8,a0=pi/8,jit=.003)
        # a closed fist: palm, four curled fingers, thumb
        if s=='R': g=lambda pts:[(x,yy+q,WR-.05+z) for x,q,z in pts]
        else: g=lambda pts:[(x,yy-q,WR-.05+z) for x,q,z in pts]
        a.hull(g([(-.035,-.03,.055),(.035,-.03,.055),(-.035,.025,.055),(.035,.025,.055),(-.048,-.034,-.02),(.05,-.034,-.02),(-.045,.02,-.03),(.045,.02,-.03)]),'Skin',hd)
        for i in range(4): x=-.041+i*.0275; a.hull(g([(x+d,q,z) for d in(-.0125,.0125) for q,z in((-.044,-.012),(-.05,-.045),(-.02,-.078),(.03,-.07),(.036,-.045),(-.02,-.02))]),'Skin',hd)
        a.hull(g([(.05,-.02,.02),(.066,-.03,-.02),(.05,-.045,-.05),(.03,-.052,-.055),(.03,-.03,-.01),(.062,0,-.03)]),'Skin',hd)
    # ---- staff: hewn shaft, thick crooked head
    k=part('Staff'); o=V((.6,-.3,0)); A=lambda x,z:(o.x+x,o.y,o.z+z)
    k.loft([(A(0,0),.021,.021),(A(.004,.45),.027,.026),(A(0,.84),.027,.028),(A(-.004,1.2),.031,.03),(A(0,1.29),.036,.034),(A(.028,1.38),.05,.043),(A(.056,1.45),.056,.047,.25),(A(.066,1.49),.046,.04,.35)],'Staff','staff',n=7,jit=.0035,seed=2)
    k.loft([(A(-.003,1.17),.037,.036),(A(-.003,1.215),.037,.036)],'StaffBand','staff',n=7)
    g=part('Gem'); g.hull([A(.07,1.48),A(.07,1.74)]+[(o.x+.07+cos(q)*.075,o.y+sin(q)*.075,1.59) for q in [i/6*2*pi for i in range(6)]],'Gem','staff')
    g=part('Bag'); g.hull([(-.2,a*.15,.98) for a in(-1,1)]+[(-.4,a*.14,.97) for a in(-1,1)]+[(-.2,a*.17,1.3) for a in(-1,1)]+[(-.43,a*.15,1.24) for a in(-1,1)]+[(-.44,a*.12,1.05) for a in(-1,1)],'Bag','spine')
    g.hull([(-.2,a*.185,1.28) for a in(-1,1)]+[(-.44,a*.165,1.22) for a in(-1,1)]+[(-.2,a*.17,1.36) for a in(-1,1)]+[(-.4,a*.15,1.33) for a in(-1,1)]+[(-.46,a*.14,1.13) for a in(-1,1)],'BagTop','spine')
    g.loft([((-.34,-.23,1.42),.055,.055),((-.34,.23,1.42),.055,.055)],'BagTop','spine',n=6) if 0 else g.hull([(-.32+cos(q)*.06,a*.2,1.41+sin(q)*.06) for a in(-1,1) for q in [i/7*2*pi for i in range(7)]],'BagTop','spine')
    return [p.build(n,arm) for n,p in P]

def rig():
    a=bpy.data.armatures.new('HeroRig'); o=bpy.data.objects.new('Hero',a); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active=o; bpy.ops.object.mode_set(mode='EDIT')
    for n,h,t,p in BONES:
        b=a.edit_bones.new(n); b.head=h; b.tail=t; b.roll=0
        if p: b.parent=a.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT'); return o

# ---------- posing
T,RI=.42,.2
B={n:(V(h),V(t),p) for n,h,t,p in BONES}
def swing(a,b): return a.rotation_difference(b).to_matrix().to_4x4()
def ik(a,t,l1,l2,bend):
    d=t-a; q=min(d.length,(l1+l2)*.9995); u=d.normalized(); k=(l1*l1-l2*l2+q*q)/(2*q); h=math.sqrt(max(0,l1*l1-k*k)); n=(bend-u*bend.dot(u)).normalized(); return a+u*k+n*h,a+u*q
def pose(hips,lean,feet,handR,handL,staff,twist=0,head=0,look=-.42,cape=(.55,.25,.12,-.1),flap=(0,0,0,0),roll=0):
    """All targets in rig space. feet: {side:(ankle, pitch)}. staff:(base, direction)."""
    X={'root':M.Identity(4)}
    def rigid(n,h,R): X[n]=M.Translation(h)@R@M.Translation(-B[n][0])
    rigid('hips',hips,M.Rotation(twist*.5,4,'Z')@M.Rotation(lean*.35,4,'Y'))
    sp=X['hips']@B['spine'][0]; rigid('spine',sp,M.Rotation(-twist,4,'Z')@M.Rotation(lean,4,'Y'))
    hd=X['spine']@B['head'][0]; rigid('head',hd,M.Rotation(look,4,'Z')@M.Rotation(head,4,'Y'))
    dn=V((0,0,-1))
    for s,y in S:
        an,pit=feet[s]; a=X['hips']@B[f'thigh.{s}'][0]; kn,e=ik(a,an,HIP-KNEE,KNEE-ANK,V((1,y*.06,.15)))
        rigid(f'thigh.{s}',a,swing(dn,(kn-a).normalized())); rigid(f'shin.{s}',kn,swing(dn,(e-kn).normalized())); rigid(f'foot.{s}',e,M.Rotation(pit,4,'Y'))
        a=X['spine']@B[f'arm.{s}'][0]; h=handR if s=='R' else handL; el,w=ik(a,h,SH-EL,EL-WR,V((-.55,y*.5,-1)))
        rigid(f'arm.{s}',a,swing(dn,(el-a).normalized())); f=(w-el).normalized(); rigid(f'fore.{s}',el,swing(dn,f))
        rigid(f'hand.{s}',w,swing(dn,f))
    bd=staff[1].normalized(); rigid('staff',staff[0],swing(V((0,0,1)),bd))
    # turn the fist so its fingers wrap the shaft
    if staff[1].length>0:
        w=X['hand.R']@B['hand.R'][0]; f=(w-(X['fore.R']@B['fore.R'][0])).normalized(); x=(-bd-f*(-bd).dot(f)).normalized(); z=-f; yv=z.cross(x); R=M((x,yv,z)).transposed().to_4x4(); rigid('hand.R',w,R)
    a=X['spine']@B['cape.1'][0]; ang=0
    for i in range(4):
        ang+=cape[i]+flap[i]; rigid(f'cape.{i+1}',a,M.Rotation(roll*(i+1)*.12,4,'Z')@M.Rotation(ang,4,'Y')@M.Rotation(roll*(i+1)*.05,4,'X')); a=X[f'cape.{i+1}']@B[f'cape.{i+1}'][1]
    return X
def grip(hand,base): # shaft passes through the fist
    return hand,(hand-base)
def key(o,X,fr):
    D=o.data.bones
    for n,(h,t,p) in B.items():
        pb=o.pose.bones[n]; m0=D[n].matrix_local; P=X[p] if p else M.Identity(4); mb=m0.inverted()@P.inverted()@X[n]@m0; pb.rotation_mode='QUATERNION'; pb.matrix_basis=mb
        for c in ('location','rotation_quaternion'): pb.keyframe_insert(c,frame=fr)
def walk(ph):
    """ph 0..2: two steps. The rig origin travels up the stair line at constant speed."""
    n=int(ph)%2; f=ph-int(ph); e=f*f*(3-2*f); st,sw=('R','L') if n==0 else ('L','R')
    # hips sit behind the leading foot, as in the reference picture
    hips=V((-.21+.015*sin(f*2*pi),0,.735+.03*sin(f*pi))); feet={}
    lift=max(0,f-.55)/.45; feet[st]=(V((0-f*T+.05*lift,HY*(-1 if st=='R' else 1),ANK-f*RI+.075*lift**1.5)),.42*lift**1.4)
    k=min(1,f*1.45); up=k*k*(3-2*k); feet[sw]=(V((-T+(2*e-f)*T+.05*(1-min(1,f*3)),HY*(-1 if sw=='R' else 1),ANK-RI+(2*up-f)*RI+.075*(1-min(1,f*3))+.13*sin(min(1,f*1.15)*pi)**1)),.42*(1-min(1,f*2.2))+.25*sin(f*pi)-.12*sin(min(1,f)*pi)**4)
    # staff: planted for one step, swung for the next
    if n==0: base=V((.06-f*T,-.31,-f*RI)); hx=.27-.12*f
    else: base=V((.06-T+e*2*T-f*T,-.31,-RI+(2*up-f)*RI+.1*sin(f*pi))); hx=.15+.12*e
    hand=V((hx,-.31,.93-.02*sin(ph*pi)-(.05*f if n==0 else .05*(1-e)))); d=(hand-base).normalized(); a=ph*pi
    lh=V((-.27-cos(a)*.1,.27,.86+.04*cos(a)))
    q=ph*pi; fl=[.05*sin(q*2-i*1.1) for i in range(4)]
    X=pose(hips,.36+.02*sin(f*pi),feet,hand,lh,(hand-d*min(.98,(hand-base).length),d),twist=.12*cos(a),head=.05,cape=(.6,.16,.04,-.16),flap=fl,roll=.55+.12*sin(q)); return X
def idle(t):
    q=t*2*pi; b=.008*sin(q); hand=V((.3,-.32,1.02+b)); base=V((.22,-.32,0)); d=(hand-base).normalized()
    return pose(V((0,0,.875-.02+b)),.05,{'R':(V((.09,-HY,ANK)),0),'L':(V((-.1,HY,ANK)),0)},hand,V((-.03,.29,.86+b)),(hand-d*1.02,d),cape=(.14,.08,.05,.02),flap=[.035*sin(q-i) for i in range(4)],head=.0)
def kneel(t):
    q=t*2*pi; b=.012*sin(q); hand=V((.42,-.3,.72)); base=V((.44,-.3,0)); d=(hand-base).normalized()
    return pose(V((-.12,0,.42+b)),.62+b,{'R':(V((.24,-HY,ANK)),0),'L':(V((-.52,HY,ANK-.2)),.95)},hand,V((.2,.26,.42)),(hand-d*.86,d),head=.62+b*3,cape=(.05,.02,.05,.1),flap=[.02*sin(q-i) for i in range(4)])
def fallen(t):
    """Lies along the slope of the stair."""
    q=t*2*pi; b=.008*sin(q); hand=V((1.0,-.36,.70)); d=V((.88,-.05,.47)).normalized()
    X=pose(V((.0,0,.26)),1.02,{'R':(V((-.62,-HY-.04,-.13)),1.2),'L':(V((-.5,HY+.05,.02)),1.1)},hand,V((.75,.38,.62)),(hand-d*.75,d),head=1.05,look=-.55,cape=(.12,.0,.0,.05),flap=[b]*4)
    return X
def animate(o):
    o.animation_data_create()
    for name,fn,n,span in (('Climb',walk,48,2),('Idle',idle,40,1),('Kneel',kneel,20,1),('Fallen',fallen,40,1)):
        ac=bpy.data.actions.new(name); ac.use_fake_user=True; o.animation_data.action=ac
        for i in range(n+1): key(o,fn(i/n*span),i)
        tr=o.animation_data.nla_tracks.new(); tr.name=name; st=tr.strips.new(name,0,ac); tr.mute=True
    o.animation_data.action=None
def make():
    o=rig(); m=model(o); animate(o); return o,m
