import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
kind=sys.argv[1];w,h,s=map(int,sys.argv[2:5]);out=sys.argv[5];cpu=int(sys.argv[6])
reset(w,h,s,cpu);random.seed(3);K=blackm();TK=mat('tk',color=(.3,.3,.29,1),rough=.9,spec=0,emit=(1,1,.97,1),es=.17);O=orangem(.3);TW=white()
g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g)
def put(t,x,y,z,o=0,sz=.4,tail=1):
    e,ww,hh=msg(t,sz,O if o else K,TW if o else TK,d=.42,bev=.13,tail=tail);e.location=(x+(ww/2 if tail==1 else -ww/2),y,z);e.parent=g
    if o:bulb(e,-.55,90,.7)
def flat(t,x,y,z,mb,mt,sz,tail=1):
    e,ww,hh=msg(t,sz,mb,mt,d=.42,bev=.14,tail=tail);e.location=(x+(ww/2 if tail==1 else -ww/2),y,z);e.parent=g
def bub(w_,h_,side,r=.5):
    """контур сообщения с плавным хвостиком: side=1 слева, -1 справа"""
    P=[];r=min(r,h_/2-.002)
    arc=lambda cx,cy,a0,a1,rad=r:[P.append((cx+rad*math.cos(math.radians(a0+(a1-a0)*i/18)),cy+rad*math.sin(math.radians(a0+(a1-a0)*i/18)))) for i in range(19)]
    bz=lambda a,c,b:[P.append(tuple((1-t)**2*a[k]+2*t*(1-t)*c[k]+t*t*b[k] for k in(0,1))) for t in [i/14 for i in range(15)]]
    L,B=-w_/2,-h_/2
    arc(w_/2-r,h_/2-r,90,0);arc(w_/2-r,B+r,0,-90)
    bz((L+.62,B),(L+.3,B-.01),(L+.12,B+.1));bz((L+.12,B+.1),(L-.02,B-.02),(L-.2,B-.03));arc(L-.2,B+.03,270,120,.06);bz((L-.2,B+.09),(L,B+.16),(L,B+.56))
    arc(L+r,h_/2-r,180,90)
    return P if side==1 else [(-x,y) for x,y in P][::-1]
def line(pts,rad,m,par):
    c=bpy.data.curves.new('l','CURVE');c.dimensions='3D';c.bevel_depth=rad;c.bevel_resolution=4;c.use_fill_caps=True;q=c.splines.new('POLY');q.points.add(len(pts)-1)
    for i,p in enumerate(pts):q.points[i].co=(*p,1)
    c.materials.append(m);o=bpy.data.objects.new('l',c);bpy.context.collection.objects.link(o);o.parent=par
def disc(rad,d,bv,m,par,loc):
    bpy.ops.mesh.primitive_cylinder_add(radius=rad,depth=d,vertices=128);o=bpy.context.object;o.data.materials.append(m);[setattr(p,'use_smooth',True) for p in o.data.polygons];o.parent=par;o.location=loc;q=o.modifiers.new('b','BEVEL');q.width=bv;q.segments=8;return o
def bubble(t,time,side,mb,mt,ms,sz=.6,ticks=0,tm=None,av=None,face=None,ini=None):
    """сообщение целиком: текст, время, галочки, аватар"""
    e=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(e);D=.3
    x=text(t,sz,mt);tw=x.dimensions.x;n=text(time,sz*.44,ms);nw=n.dimensions.x;tk=.42*ticks and .5
    W=.46+tw+.34+nw+(tk+.1 if tk else 0)+.36;H=sz*1.0+.72;b=slab(bub(W,H,side),D,.085,mb);b.parent=e;Z=D/2+.003
    x.parent=n.parent=e;x.location=(-W/2+.46,.03,Z);n.location=(-W/2+.46+tw+.34,-H/2+.33,Z)
    if ticks:
        X=W/2-.36-tk;Y=-H/2+.3
        for k in range(ticks):line([(X+k*.17,Y+.06,Z+.01),(X+k*.17+.09,Y-.03,Z+.01),(X+k*.17+.28,Y+.17,Z+.01)],.018,tm or ms,e)
    if av:
        cx=side*-(W/2+.27+.62);cy=-H/2+.52;disc(.52,D,.085,av,e,(cx,cy,0))
        if ini:
            i=text(ini,.42,mt,'CENTER');i.parent=e;i.location=(cx,cy,Z)
        else:
            disc(.155,.06,.02,face,e,(cx,cy+.12,Z));s=slab([(cx+.3*math.cos(math.radians(a)),cy-.34+.27*math.sin(math.radians(a))) for a in range(180,-1,-8)],.06,.02,face);s.parent=e;s.location=(0,0,Z)
    e.parent=g;return e,W,H
def catcher(z):
    """прозрачная плоскость: в картинку попадает только мягкая тень"""
    bpy.ops.mesh.primitive_plane_add(size=80,location=(0,0,z));p=bpy.context.object;p.is_shadow_catcher=True;p.parent=g
if kind=='pile':
    # одно и то же сообщение уходит вглубь, одна серая галочка: доставлено, но не прочитано
    for i in range(4):
        c=.8-.05*i;A=mat('g%d'%i,color=(c,c,c,1),rough=.42,spec=.4,coat=.25,coatr=.2);q=.1+.1*i;B=mat('t%d'%i,color=(q,q,q,1),rough=.9)
        e,W,H=bubble('Купите у нас!',('10:15','10:42','11:08','11:30')[3-i],1,A,B,B,.56,1);e.location=(-4.1+i*1.0+W/2,-1.95+i*1.36,.9-i*.7)
    catcher(-1.9)
elif kind=='white':
    W1=mat('w',color=(.93,.93,.93,1),rough=.32,coat=.5,coatr=.08);e,W,H=bubble('Кого посоветуете?','18:20',1,W1,mat('wt',color=(.012,.012,.013,1),rough=.8),mat('ws',color=(.2,.2,.2,1),rough=.8),.62,0,None,mat('av',color=(.03,.03,.031,1),rough=.35,coat=.6,coatr=.1),W1);e.location=(.55,0,.75);catcher(-.1)
elif kind=='black':
    e,W,H=bubble('Поможем! Какая задача?','18:20',-1,mat('b',color=(.012,.012,.013,1),rough=.35,coat=.6,coatr=.12),white(),mat('bs',color=(.4,.4,.4,1),rough=.8,emit=(1,1,1,1),es=.18),.52,2,mat('bt',color=(1,.2,.03,1),rough=.5,emit=(1,.16,.01,1),es=.8),mat('av2',color=(.93,.93,.93,1),rough=.3,coat=.6,coatr=.08),None,' ');e.location=(-.72,0,.75)
    i=text('АИ',.42,mat('ai',color=(1,.125,.008,1),rough=.5,emit=(1,.12,.004,1),es=.3),'CENTER');i.parent=e;i.location=(W/2+.89,-H/2+.52,.155);catcher(-.1)
elif kind=='old':
    # одно и то же предложение снова и снова, уходит в темноту
    for i in range(7): put('Купите у нас!',-3.5+i*.6,-1.45+i*.6,1.4-i*1.15,0,.62)
else:
    put('Кого посоветуете?',-3.2,.95,.7,1,.62);put('Поможем! Какая задача?',3.3,-.75,.2,0,.5,-1)
g.rotation_euler=tuple(math.radians(v) for v in {'pile':(-14,-16,0),'white':(-14,-10,0),'black':(-14,10,0)}.get(kind,(-14,-14,4)));cam((0,0,20),(0,0,0),{'pile':66,'black':76,'white':80}.get(kind,84),dof=19,f=1.6 if kind in('old','new') else 5)
if kind in('pile','white','black'):
    [setattr(n.inputs[0],'default_value',(.8,.8,.8,1)) for n in bpy.context.scene.world.node_tree.nodes if n.type=='BACKGROUND'];[setattr(n.inputs[1],'default_value',.55) for n in bpy.context.scene.world.node_tree.nodes if n.type=='BACKGROUND']
    area((-6,9,11),(0,0,0),5,900,(1,1,1));area((9,2,8),(0,0,0),4,260,(1,1,1))
else:
    area((-9,7,5),(0,0,0),6,420,(1,.97,.94),1.4);area((10,3,3.4),(1,0,0),1,520,(.93,.96,1),12);area((-2,13,9),(0,0,0),11,420,(1,1,1),2)
render(out)
