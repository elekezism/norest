"""The canyon kit: hewn blocks, chipped steps, plants, ruins and the shrine gate. Materials name a role the game recolours."""
import bpy,bmesh,math,random
from mathutils import Vector as V, Matrix as M
import hero
from hero import Part,pi,sin,cos
hero.COL.update(Rock='#cf8f78',Shade='#8b5a68',Top='#ecc39a',Chip='#f5d3ac',Plant='#7f8a4c',PlantTop='#a3ab66',Stone='#d2a487',StoneShade='#94686c',StoneTop='#f3c99c',Gate='#c94f35',GateTop='#df6a48',Paper='#ffe0a0',Brick='#cf8268')
def block(p,x0,x1,y0,y1,z0,z1,r,j=.08,cut=.5,d=(.12,.35),taper=.06,role='Rock',top='Top'):
    """A cliff block: a box whose upper corners are hewn off, so every silhouette is different."""
    c=[]; cx,cy=(x0+x1)/2,(y0+y1)/2; w,l,h=x1-x0,y1-y0,z1-z0
    for x in(x0,x1):
        for y in(y0,y1):
            c.append(V((x+r.uniform(-j,j),y+r.uniform(-j,j),z0)))
            tx,ty=x+(cx-x)*taper*2+r.uniform(-j,j),y+(cy-y)*taper*2+r.uniform(-j,j); tz=z1+r.uniform(-j,j)*.8
            if r.random()<cut:
                a=r.uniform(*d)
                c+=[V((tx+(cx-x)*a*r.uniform(.5,1.4),ty,tz)),V((tx,ty+(cy-y)*a*r.uniform(.5,1.4),tz)),V((tx,ty,tz-h*a*r.uniform(.15,.5)))]
            else: c.append(V((tx,ty,tz)))
    faces(p,c,role,top)
def faces(p,pts,role,top,up=.72):
    b=bmesh.new();[b.verts.new(q) for q in pts];g=bmesh.ops.convex_hull(b,input=b.verts);bmesh.ops.delete(b,geom=[x for x in set(g['geom_interior']+g['geom_unused']) if isinstance(x,bmesh.types.BMVert)],context='VERTS')
    bmesh.ops.dissolve_limit(b,angle_limit=.05,verts=b.verts,edges=b.edges);b.normal_update();b.verts.index_update()
    for f in b.faces: p.add([v.co.copy() for v in f.verts],[list(range(len(f.verts)))],top if f.normal.z>up else ({'Rock':'Shade','Stone':'StoneShade'}.get(role,role) if f.normal.x<-.45 else role),'x')
    b.free()
def poly(p,pts,role): p.add(pts,[list(range(len(pts)))],role,'x')
T,R,D=.42,.2,1.05
def step(p,r):
    """One tread: x -T/2..T/2, top at z 0, with notches knocked out of its leading edge."""
    a,b,deep=-T/2-.03,T/2+.03,-5.5; ys=[-D-r.uniform(0,.06)]; n=[]
    y=-D+r.uniform(.1,.5)
    while y<D-.45:
        w=r.uniform(.16,.42); n.append((y,w,r.uniform(.06,.17),r.uniform(.06,.15))); y+=w+r.uniform(.35,.9)
    y0,y1=ys[0],D
    # tread outline follows the notches
    top=[V((b,y0,0)),V((b,y1,0)),V((a,y1,0))]; edge=[V((a,y0,0))]
    for y,w,dx,dz in n: edge+=[V((a,y,0)),V((a+dx,y+w*.45,0)),V((a,y+w,0))]
    poly(p,[V((b,y0,0)),V((b,y1,0)),V((a,y1,0))]+edge[::-1],'Top')
    # riser, with the notch facets
    low=-R-.05; prev=y0
    for y,w,dx,dz in n:
        poly(p,[V((a,prev,0)),V((a,y,0)),V((a,y,low)),V((a,prev,low))],'Shade')
        m,f=V((a+dx,y+w*.45,0)),V((a,y+w*.55,-dz)); poly(p,[V((a,y,0)),m,f],'Chip'); poly(p,[m,V((a,y+w,0)),f],'Shade')
        poly(p,[V((a,y,0)),f,V((a,y+w,0)),V((a,y+w,low)),V((a,y,low))],'Shade'); prev=y+w
    poly(p,[V((a,prev,0)),V((a,y1,0)),V((a,y1,low)),V((a,prev,low))],'Shade')
    # near side, down out of sight, with a chipped corner
    q=r.uniform(.05,.16); poly(p,[V((a,y0,0)),V((b,y0,0)),V((b,y0,deep)),V((a,y0,deep))],'Rock')
    if r.random()<.6: poly(p,[V((b-.02-q,y0-.004,0)),V((b-.02,y0-.004,0)),V((b-.02-q*.4,y0-.004,-q))],'Chip')
def build(name,f,seed=1):
    p=Part(); f(p,random.Random(seed)); return p.build(name)
def cactus(p,r,n,s=1):
    for i in range(n):
        x,y=(i-(n-1)/2)*.2+r.uniform(-.03,.03),r.uniform(-.16,.16); h=r.uniform(.2,.95)*(1 if i%2 else .62); w=.085; q=r.uniform(-.2,.2)
        pts=[V((x+a*w*k,y+b*w*k,z)) for a in(-1,1) for b in(-1,1) for z,k in((0,.92),(h*.96,1),(h,.86))]
        faces(p,[M.Rotation(q,3,'Z')@(v-V((x,y,0)))+V((x,y,0)) for v in pts],'Plant','PlantTop')
def curly(p,r):
    for i in range(5):
        x,y=(i-2)*.17,r.uniform(-.12,.12); h=[.35,.85,.3,.8,.45][i]; bend=[-.1,-.04,.1,.42,.24][i]; w=.05; rings=[]
        for k in range(6): t=k/5; rings.append(((x+bend*t*t,y,h*t*(1-.12*t*abs(bend))),w*(1.05-.1*t),w*(1.05-.1*t),bend*t*1.6))
        p.loft(rings,'Plant','x',n=4,a0=pi/4); e=rings[-1]; p.loft([(e[0],w*.98,w*.98,e[3]),((e[0][0],y,e[0][2]+.015),w*.9,w*.9,e[3])],'PlantTop','x',n=4,a0=pi/4)
def pillar(p,r,broken=False):
    faces(p,[V((x,y,z)) for x in(-.46,.46) for y in(-.46,.46) for z in(0,.26)],'Stone','StoneTop'); block(p,-.37,.37,-.37,.37,.26,.44,r,.015,.2,(.1,.2),.02,'Stone','StoneTop')
    h=1.5 if broken else 2.7; block(p,-.29,.29,-.29,.29,.44,h,r,.02,.9 if broken else .2,(.25,.7) if broken else (.05,.1),.03,'Stone','StoneTop')
    if not broken: faces(p,[V((x*k,y*k,z)) for x in(-1,1) for y in(-1,1) for z,k in((h-.02,.3),(h+.2,.44),(h+.38,.44))],'Stone','StoneTop')
def brick(p,r):
    block(p,-.24,.24,-.13,.13,0,.075,r,.02,.4,(.1,.25),.02,'Brick','Top')
def gate(p,r):
    for y in(-D-.08,D+.05):
        block(p,-.2,.2,y-.2,y+.2,-.9,.3,r,.02,.6,(.1,.25),.04,'Stone','StoneTop'); p.loft([((0,y,.28),.12,.12),((0,y,1.4),.1,.1),((0,y,2.72),.092,.092)],'Gate','x',n=6,a0=.3,jit=.004)
        p.loft([((0,y,.3),.14,.14),((0,y,.42),.135,.135)],'Leather','x',n=6,a0=.3)
    faces(p,[V((x,y,z)) for x in(-.06,.06) for y in(-D-.3,D+.27) for z in(2.3,2.45)],'Gate','GateTop')
    faces(p,[V((x,y,z)) for x in(-.13,.13) for y,z in((-D-.42,2.7),(D+.39,2.7),(-D-.5,2.86),(D+.47,2.86))],'Gate','GateTop')
    faces(p,[V((x*(.6 if z>2.95 and abs(y)<.5 else 1),y,z)) for x in(-.24,.24) for y,z in((-D-.62,2.9),(0,2.84),(D+.59,2.9),(-D-.72,3.07),(D+.69,3.07),(0,3.03))],'Gate','GateTop',.5)
    faces(p,[V((x,y,z)) for x in(-.05,.05) for y in(-.14,.14) for z in(2.43,2.72)],'Paper','Paper')
def make():
    K=[]
    for i in range(6): K.append(build(f'Step{i}',step,20+i))
    for i in range(7):
        w,l=[(1.9,1.8),(1.3,1.6),(2.4,2.0),(1.6,1.5),(1.1,1.3),(2.1,1.7),(1.5,2.0)][i]
        K.append(build(f'Cliff{i}',lambda p,r:block(p,-w/2,w/2,-l/2,l/2,-8,0,r,.12,.75,(.15,.5),.07+.02*(i%3)),60+i*3))
    for i in range(4):
        w=[1.1,1.5,.9,1.8][i]; K.append(build(f'Ledge{i}',lambda p,r:block(p,-w/2,w/2,-.5,.5,-6,0,r,.08,.8,(.15,.5),.05),90+i))
    for i,(n) in enumerate((3,4,5)): K.append(build(f'Cactus{i}',lambda p,r:cactus(p,r,n),110+i))
    K.append(build('Curly',curly,3)); K.append(build('Pillar',pillar,4)); K.append(build('Ruin',lambda p,r:pillar(p,r,True),8)); K.append(build('Brick',brick,5)); K.append(build('Gate',gate,6)); return K
