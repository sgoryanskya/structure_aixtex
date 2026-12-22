# стеклянные иконки (меню и «Да, это законно») и пара картинок для «Как мы меняем логику продаж»
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
kind=sys.argv[1];w,h,s=map(int,sys.argv[2:5]);out=sys.argv[5];cpu=int(sys.argv[6])
sc=reset(w,h,s,cpu);sc.cycles.film_transparent_glass=True;sc.cycles.transparent_max_bounces=16;random.seed(3)
O=mat('o',color=(1,.15,.01,1),rough=.18,coat=1,coatr=.04,emit=(1,.145,.005,1),es=.42)
GL=mat('g',color=(1,.97,.95,1),rough=.16,trans=1,ior=1.32,coat=1,coatr=.02,emit=(1,.8,.7,1),es=.06)
W=mat('w',color=(1,1,1,1),rough=.35,emit=(1,1,1,1),es=.45)
def emp():
    e=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(e);return e
def ob(prim,m,par=None,**k):
    getattr(bpy.ops.mesh,prim)(**k);o=bpy.context.object;o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    if par:o.parent=par
    return o
def bub(w_,h_,m,dots=None,tail=1,d=.62,r=.55):
    e=emp();b=slab(rr(w_,h_,r,tail),d,.2,m);b.parent=e
    if dots:
        for i in(-1,0,1):
            q=ob('primitive_uv_sphere_add',dots,e,radius=.2,segments=40,ring_count=20);q.location=(i*.62,0,d/2);q.scale=(1,1,.45)
    return e
def cyl(m,r,d,bv,par):
    o=ob('primitive_cylinder_add',m,par,radius=r,depth=d,vertices=128);q=o.modifiers.new('b','BEVEL');q.width=bv;q.segments=8;return o
def bar(m,L,par,ang,wd=.46,d=.46):
    b=slab(rr(L,wd,wd/2-.01),d,.16,m);b.parent=par;b.rotation_euler=(0,0,math.radians(ang));return b
R=lambda *a:tuple(math.radians(x) for x in a)
if kind=='scout':
    a=bub(3.5,2.5,O,W);a.location=(-.5,.55,-.7);a.rotation_euler=R(-10,-20,5)
    L=emp();L.location=(.45,-.05,.9);L.rotation_euler=R(-12,-18,0)
    ob('primitive_torus_add',W,L,major_radius=1.28,minor_radius=.15,major_segments=128,minor_segments=32)
    b=ob('primitive_uv_sphere_add',mat('l',color=(1,1,1,1),rough=.02,trans=1,ior=1.2),L,radius=1,segments=96,ring_count=48);b.scale=(1.24,1.24,.3)
    k=bar(W,1.35,L,-45,.4,.4);k.location=(1.42,-1.42,0)
elif kind=='vop':
    g=emp();g.rotation_euler=R(-58,0,38);g.location=(0,-.1,0)
    for i,m in enumerate((O,GL,GL)):
        b=slab(rr(3.3,3.3,.75),.52,.17,m);b.parent=g;b.location=(0,0,-1.25+i*1.12)
    for i in(-1,0,1):
        q=ob('primitive_uv_sphere_add',W,g,radius=.24,segments=40,ring_count=20);q.location=(i*.75,0,1.28);q.scale=(1,1,.5)
elif kind=='zhdun':
    B=emp();B.rotation_euler=R(-66,0,-8);B.location=(0,-.75,0)
    prof=[(0,1.62),(.4,1.58),(.85,1.42),(1.22,1.14),(1.5,.76),(1.64,.4),(1.7,.1),(1.7,0),(1.5,0)];n=96;vs=[];fs=[]
    for r,z in prof:
        for i in range(n):a=2*math.pi*i/n;vs.append((max(r,.0005)*math.cos(a),max(r,.0005)*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(n):fs.append((j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n))
    me=bpy.data.meshes.new('l');me.from_pydata(vs,[],fs);me.materials.append(O);o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);o.parent=B
    for p in me.polygons:p.use_smooth=True
    q=o.modifiers.new('s','SUBSURF');q.levels=q.render_levels=2
    cyl(GL,2.05,.62,.2,B).location=(0,0,-.32);cyl(W,.12,.35,.03,B).location=(0,0,1.7);k=cyl(W,.36,.26,.11,B);k.location=(0,0,1.95)
elif kind=='pub':
    a=bub(3.3,2.3,O,None,1);a.location=(-.65,.8,-.6);a.rotation_euler=R(-10,-20,4)
    b=bub(3.1,2.1,GL,W,-1);b.location=(.7,-.75,.9);b.rotation_euler=R(-10,-20,4)
elif kind=='nobase':
    B=emp();B.rotation_euler=R(-66,0,0);B.location=(-.25,.1,-.3)
    for i in range(3): cyl(GL,1.6,.78,.2,B).location=(0,0,(i-1)*1.0)
    e=emp();e.location=(1.15,-1.05,1.7);e.rotation_euler=R(-8,-18,0);c=cyl(O,1.02,.5,.18,e);k=bar(W,1.15,e,0,.32,.2);k.location=(0,0,.27)
elif kind=='reach':
    g=emp();g.rotation_euler=R(-22,-16,0)
    ob('primitive_uv_sphere_add',GL,g,radius=1.35,segments=96,ring_count=48)
    t=ob('primitive_torus_add',O,g,major_radius=2.02,minor_radius=.17,major_segments=160,minor_segments=32);t.rotation_euler=R(68,14,0)
    q=ob('primitive_uv_sphere_add',W,g,radius=.36,segments=48,ring_count=24);q.location=(1.55,.35,1.25)
elif kind=='radar':
    g=emp();g.rotation_euler=R(-46,0,-14);g.location=(0,-.1,0)
    cyl(GL,2.05,.5,.18,g).location=(0,0,-.3)
    for r in(.75,1.4): ob('primitive_torus_add',W,g,major_radius=r,minor_radius=.06,major_segments=128,minor_segments=20).location=(0,0,.02)
    q=ob('primitive_uv_sphere_add',O,g,radius=.55,segments=64,ring_count=32);q.location=(.75,.75,.5)
    q=ob('primitive_uv_sphere_add',W,g,radius=.2,segments=32,ring_count=16);q.location=(0,0,.1)
elif kind=='doc':
    a=emp();a.rotation_euler=R(-10,-20,5);b=slab(rr(2.8,3.7,.5),.6,.2,GL);b.parent=a
    for i,w_ in enumerate((1.7,1.7,1.05)):
        k=slab(rr(w_,.26,.12),.16,.05,W);k.parent=a;k.location=((w_-1.7)/2,.95-i*.62,.34)
    e=emp();e.location=(1.05,-1.15,1.1);e.rotation_euler=R(-10,-20,5);cyl(O,.88,.5,.18,e)
    for ang,L_,x,y in((45,.95,.13,.04),(-45,.52,-.26,-.1)):
        k=bar(W,L_,e,ang,.22,.18);k.location=(x,y,.3)
elif kind=='link':
    a=emp();a.rotation_euler=R(-20,-22,24)
    t=ob('primitive_torus_add',O,a,major_radius=1.2,minor_radius=.36,major_segments=128,minor_segments=40);t.location=(-.95,0,0)
    t=ob('primitive_torus_add',GL,a,major_radius=1.2,minor_radius=.36,major_segments=128,minor_segments=40);t.location=(.95,0,0);t.rotation_euler=R(62,0,0)
elif kind=='tune':
    a=emp();a.rotation_euler=R(-10,-20,5)
    for i,x in enumerate((.9,-.75,.35)):
        b=slab(rr(4.0,.8,.39),.5,.18,GL);b.parent=a;b.location=(0,1.25-i*1.25,0)
        c=cyl(O if i!=1 else W,.56,.42,.14,a);c.location=(x,1.25-i*1.25,.42)
elif kind=='clock':
    a=emp();a.rotation_euler=R(-16,-22,4);cyl(GL,1.95,.7,.24,a)
    k=bar(O,1.35,a,90,.34,.3);k.location=(0,.52,.5);k=bar(O,1.05,a,-28,.34,.3);k.location=(.4,-.2,.5)
    ob('primitive_torus_add',W,a,major_radius=1.62,minor_radius=.07,major_segments=128,minor_segments=20).location=(0,0,.36)
elif kind=='ok':
    a=bub(3.9,2.9,GL,None,1);a.location=(-.1,.15,-.3);a.rotation_euler=R(-10,-20,4)
    e=emp();e.location=(.05,.1,.55);e.rotation_euler=R(-10,-20,4)
    k=bar(O,2.2,e,48,.5,.46);k.location=(.4,.18,0);k=bar(O,1.2,e,-45,.5,.46);k.location=(-.62,-.28,0)
else:
    a=bub(3.9,2.9,GL,None,1);a.location=(-.1,.15,-.3);a.rotation_euler=R(-10,-20,4)
    e=emp();e.location=(.1,.15,.55);e.rotation_euler=R(-10,-20,4);bar(O,2.3,e,45,.56,.5);k=bar(O,2.3,e,-45,.56,.5)
cam((0,0,17),(.05,-.05,0),94)
area((-7,6,5),(0,0,0),5,430,(1,.97,.94),1.6);area((8,2,4),(0,0,0),1.2,420,(1,.96,.92),9);area((-1,9,-2),(0,0,0),8,420,(1,.9,.84),2);area((0,-8,3),(0,0,0),6,120,(1,.4,.12),2);bk=area((0,3.5,-6),(0,0,0),4,70,(1,.9,.85))
render(out)
