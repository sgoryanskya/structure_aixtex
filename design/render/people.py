# «Как меняются коммерческие коммуникации»: человек из стекла, ИИ-агент оранжевый. 1 человек-человек, 2 человек-агент, 3 агент-агент
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
k=int(sys.argv[1]);w,h,s=map(int,sys.argv[2:5]);out=sys.argv[5];cpu=int(sys.argv[6])
sc=reset(w,h,s,cpu);sc.cycles.film_transparent_glass=True;sc.cycles.transparent_max_bounces=16
O=mat('o',color=(1,.15,.01,1),rough=.18,coat=1,coatr=.04,emit=(1,.145,.005,1),es=.6)
GL=mat('g',color=(1,1,1,1),rough=.17,trans=1,ior=1.33,coat=1,coatr=.02,emit=(1,1,1,1),es=.035)
W=mat('w',color=(1,1,1,1),rough=.35,emit=(1,1,1,1),es=.5)
R=lambda *a:tuple(math.radians(x) for x in a)
D=mat('d',color=(.02,.02,.02,1),rough=.4)
def emp(x,y,z,rx=-10,ry=0,rz=0):
    e=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(e);e.location=(x,y,z);e.rotation_euler=R(rx,ry,rz);return e
def ball(m,r,par,loc,sc_=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=96,ring_count=48);o=bpy.context.object;o.data.materials.append(m);o.parent=par;o.location=loc;o.scale=sc_
    for p in o.data.polygons:p.use_smooth=True
    return o
def bust(W_,H,top,bot,n=26):
    p=[]
    def arc(cx,cy,rx,ry,a0,a1):
        for i in range(n+1):a=math.radians(a0+(a1-a0)*i/n);p.append((cx+rx*math.cos(a),cy+ry*math.sin(a)))
    arc(0,H/2-top,W_/2,top,90,0);arc(W_/2-bot,-H/2+bot,bot,bot,0,-90);arc(-W_/2+bot,-H/2+bot,bot,bot,-90,-180);arc(0,H/2-top,W_/2,top,180,90)
    return p
def man(x,ry):
    e=emp(x,-.1,0,-8,ry);ball(GL,.74,e,(0,1.12,0));b=slab(bust(2.7,1.65,1.32,.32),1.05,.36,GL);b.parent=e;b.location=(0,-.72,0)
def bot(x,ry):
    e=emp(x,0,0,-8,ry);b=slab(rr(2.75,2.75,.92,n=22),1.35,.46,O);b.parent=e
    for d in(-.46,.46):
        q=slab(rr(.36,.78,.17),.24,.09,W);q.parent=e;q.location=(d,.1,.68)
def bub(x,y,z,m,tail,ry,dt=None):
    e=emp(x,y,z,-6,ry);b=slab(rr(1.75,.98,.4,tail),.5,.17,m);b.parent=e
    for i in(-1,0,1):ball(dt or W,.115,e,(i*.4,0,.24),(1,1,.5))
X=3.15
if k==1: man(-X,-16);man(X,16);bub(-.42,.72,.5,GL,1,10,D);bub(.42,-.62,.9,GL,-1,8)
elif k==2: man(-X,-16);bot(X,16);bub(-.42,.72,.5,GL,1,10,D);bub(.42,-.62,.9,O,-1,8)
else:
    bot(-X,-16);bot(X,16)
    for y,m,L,x in((.42,W,2.0,-.1),(-.42,O,2.0,.1)):
        b=slab(rr(L,.34,.16),.34,.13,m);b.location=(x,y,.5);b.rotation_euler=R(-6,0,0)
cam((0,0,24),(0,0,0),87)
area((-9,7,6),(0,0,0),5,620,(1,1,1),1.8);area((13,3,.4),(0,0,0),1.2,900,(1,1,1),9);area((-1,10,-2),(0,0,0),10,520,(1,1,1),2);area((0,-9,3),(0,0,0),8,150,(1,.5,.25),2);area((0,3.5,-7),(0,0,0),6,110,(1,1,1))
if k>1:
    for x in((X,) if k==2 else(-X,X)):
        e=emp(x,-1.2,-1.4,0);bulb(e,-.2,60,.8)
render(out)
