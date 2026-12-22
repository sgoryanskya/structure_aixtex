import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
kind=sys.argv[1];w,h,s=map(int,sys.argv[2:5]);out=sys.argv[5];cpu=int(sys.argv[6])
reset(w,h,s,cpu);random.seed(3);K=blackm();TK=mat('tk',color=(.3,.3,.29,1),rough=.9,spec=0,emit=(1,1,.97,1),es=.17);O=orangem(.3);TW=white()
g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g)
def put(t,x,y,z,o=0,sz=.4,tail=1):
    e,ww,hh=msg(t,sz,O if o else K,TW if o else TK,d=.42,bev=.13,tail=tail);e.location=(x+(ww/2 if tail==1 else -ww/2),y,z);e.parent=g
    if o:bulb(e,-.55,90,.7)
if kind=='old':
    # одно и то же предложение снова и снова, уходит в темноту
    for i in range(7): put('Купите у нас!',-3.5+i*.6,-1.45+i*.6,1.4-i*1.15,0,.62)
elif kind=='sell': put('Купите у нас!',-2.35,0,.6,0,.9)
elif kind=='ask': put('Кого посоветуете?',-3.1,0,.6,1,.8)
elif kind=='ans': put('Поможем! Какая задача?',3.55,0,.6,0,.72,-1)
else:
    put('Кого посоветуете?',-3.2,.95,.7,1,.62);put('Поможем! Какая задача?',3.3,-.75,.2,0,.5,-1)
g.rotation_euler=(math.radians(-14),math.radians(-22 if kind in('old','sell') else -16),math.radians(4));cam((0,0,20),(0,0,0),84,dof=19,f=1.6)
area((-9,7,5),(0,0,0),6,420,(1,.97,.94),1.4);area((10,3,3.4),(1,0,0),1,520,(.93,.96,1),12);area((-2,13,9),(0,0,0),11,420,(1,1,1),2)
render(out)
