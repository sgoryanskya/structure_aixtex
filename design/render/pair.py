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
def catcher(z):
    """прозрачная плоскость: в картинку попадает только мягкая тень"""
    bpy.ops.mesh.primitive_plane_add(size=80,location=(0,0,z));p=bpy.context.object;p.is_shadow_catcher=True;p.parent=g
if kind=='pile':
    # серые сообщения на сером: одно и то же, никто не замечает
    A=mat('g1',color=(.72,.72,.72,1),rough=.5,spec=.3);B=mat('g2',color=(.2,.2,.2,1),rough=.9)
    for i in range(5): flat('Купите у нас!',-3.75+i*.98,-1.42+i*.8,1.3-i*.5,A,B,.5)
    catcher(-1.6)
elif kind=='white':
    flat('Кого посоветуете?',-3.1,0,.75,mat('w',color=(.93,.93,.93,1),rough=.35,coat=.5,coatr=.1),mat('wt',color=(.012,.012,.013,1),rough=.8),.8);catcher(-.1)
elif kind=='black':
    flat('Поможем! Какая задача?',3.55,0,.75,mat('b',color=(.012,.012,.013,1),rough=.35,coat=.6,coatr=.12),white(),.72,-1);catcher(-.1)
elif kind=='old':
    # одно и то же предложение снова и снова, уходит в темноту
    for i in range(7): put('Купите у нас!',-3.5+i*.6,-1.45+i*.6,1.4-i*1.15,0,.62)
else:
    put('Кого посоветуете?',-3.2,.95,.7,1,.62);put('Поможем! Какая задача?',3.3,-.75,.2,0,.5,-1)
g.rotation_euler=(math.radians(-14),math.radians(-22 if kind in('old','pile') else -14),math.radians(4));cam((0,0,20),(0,0,0),84,dof=19,f=1.6 if kind in('old','new') else 5)
if kind in('pile','white','black'):
    [setattr(n.inputs[0],'default_value',(.8,.8,.8,1)) for n in bpy.context.scene.world.node_tree.nodes if n.type=='BACKGROUND'];[setattr(n.inputs[1],'default_value',.55) for n in bpy.context.scene.world.node_tree.nodes if n.type=='BACKGROUND']
    area((-6,9,11),(0,0,0),5,900,(1,1,1));area((9,2,8),(0,0,0),4,260,(1,1,1))
else:
    area((-9,7,5),(0,0,0),6,420,(1,.97,.94),1.4);area((10,3,3.4),(1,0,0),1,520,(.93,.96,1),12);area((-2,13,9),(0,0,0),11,420,(1,1,1),2)
render(out)
