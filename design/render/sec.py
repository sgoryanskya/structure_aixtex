# первые экраны страниц «Решения», «Кейсы», «О компании», «Контакты», «Технологии»
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
import bmesh
kind=sys.argv[1];w,h,s=map(int,sys.argv[2:5]);out=sys.argv[5];cpu=int(sys.argv[6])
sc=reset(w,h,s,cpu);random.seed(5);K=blackm();TK=dimt();O=orangem(.3);TW=white()
TM=mat('tm',color=(.42,.42,.41,1),rough=.7);GO=mat('go',color=(1,.125,.008,1),rough=.2,coat=1,coatr=.03,emit=(1,.12,.004,1),es=.3)
DK=mat('dk',color=(.02,.02,.021,1),rough=.28,coat=.9,coatr=.06)
R=lambda *a:tuple(math.radians(x) for x in a)
def emp(par=None,loc=(0,0,0),rot=(0,0,0),mode='XYZ'):
    e=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(e);e.rotation_mode=mode;e.parent=par;e.location=loc;e.rotation_euler=R(*rot);return e
def ob(prim,m,par=None,**k):
    getattr(bpy.ops.mesh,prim)(**k);o=bpy.context.object;o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    o.parent=par;return o
def cyl(m,r,d,bv,par,loc=(0,0,0)):
    o=ob('primitive_cylinder_add',m,par,radius=r,depth=d,vertices=128);o.location=loc;q=o.modifiers.new('b','BEVEL');q.width=bv;q.segments=8;return o
def lathe(prof,m,par,loc=(0,0,0)):
    me=bpy.data.meshes.new('l');n=96;vs=[];fs=[]
    for r,z in prof:
        for i in range(n):a=2*math.pi*i/n;vs.append((max(r,.0005)*math.cos(a),max(r,.0005)*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(n):fs.append((j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n))
    me.from_pydata(vs,[],fs);me.materials.append(m);o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o)
    for p in me.polygons:p.use_smooth=True
    q=o.modifiers.new('s','SUBSURF');q.levels=q.render_levels=2;o.parent=par;o.location=loc;return o
def bell(par,loc,k,rot):
    B=emp(par,loc,rot);B.scale=(k,)*3
    lathe([(0,1.5),(.35,1.47),(.75,1.34),(1.12,1.1),(1.4,.76),(1.56,.4),(1.63,.14),(1.76,.04),(1.76,-.03),(1.6,-.05),(1.5,.02)],GO,B)
    lathe([(0,0),(.13,0),(.13,.3),(.13,.34),(0,.36)],DK,B,(0,0,1.42));lathe([(0,.18),(.22,.17),(.34,.1),(.36,0),(.3,-.08),(0,-.09)],DK,B,(0,0,1.82))
    lathe([(0,.1),(1.7,.1),(1.86,.06),(1.92,-.06),(1.92,-.3),(1.86,-.4),(0,-.41)],DK,B,(0,0,-.2));return B
def spot(loc,to,e,col,ang):
    l=bpy.data.lights.new('s','SPOT');l.energy=e;l.color=col;l.spot_size=math.radians(ang);l.spot_blend=1;l.shadow_soft_size=1.1;o=bpy.data.objects.new('s',l);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def backdrop(z=-3.2):
    bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,z));bpy.context.object.data.materials.append(mat('bk',color=(.017,.016,.0155,1),rough=.8,spec=.15))
    spot((-5,6,9),(.6,-.4,z),4200,(1,.93,.88),44);spot((1.5,-7,1.5),(.6,-1.6,z),1100,(1,.3,.08),80)
def fit(o,m): o.data.materials.clear();o.data.materials.append(m)
if kind=='cases':
    # воронка: ступени сужаются к результату
    backdrop();g=emp(None,(.6,-.05,0),(-16,-18,3));X=-3.1
    for i,(a,b,W) in enumerate([('Сообщений','150 тыс.+',7.3),('Ответили','18 тыс.+',6.1),('Согласились','≈4 000',5.0),('Купили','≈800',3.9)]):
        hot=i==3;e=emp(g,(X+W/2,2.35-i*1.56,-.9+i*.5));q=slab(rr(W,1.36,.42),.6,.15,O if hot else K);q.parent=e
        t=text(a,.4,TW if hot else mat('t%d'%i,color=(.2,.2,.195,1),rough=.8));t.parent=e;t.location=(-W/2+.42,0,.305)
        n=text(b,.66,TW if hot else TM,'RIGHT');n.parent=e;n.location=(W/2-.42,0,.305)
        if hot:bulb(e,-.55,120,.7)
    cam((0,0,19),(0,0,0),64)
elif kind=='about':
    # рутина вокруг, мастерство в центре
    T=['Поиск контактов','Автодозвоны','Чтение скрипта','Сотни отказов','Рутинная переписка','Первый контакт'];y=0;rows=[]
    for r in range(11):
        L=[msg('Мастерство',.74,O,TW,d=.5,bev=.15,padx=.55,pady=.38,r=.5) if (r,c)==(5,2) else msg(T[(r*4+c*5)%6],.42,K,TK) for c in range(5)];H=max(q[2] for q in L);W=sum(q[1] for q in L)+.3*4;rows.append((L,H,W))
    g=emp(None,(0,0,0),(-34,-8,-13))
    for r,(L,H,W) in enumerate(rows):
        x=-W/2+(.7 if r%2 else -.6)
        for c,(e,ww,hh) in enumerate(L):
            hot=(r,c)==(5,2);e.location=(x+ww/2,y-H/2,.7 if hot else random.uniform(-.14,.16));e.parent=g;x+=ww+.3
            if hot:bulb(e,-.55,130,.8);S=e
        y-=H+.3
    bpy.context.view_layer.update();c=S.matrix_world.translation.copy();yy=(rows[5][1]/2+sum(q[1]+.3 for q in rows[:5]))
    g.location=Vector((.7,0,0))-(g.rotation_euler.to_matrix()@Vector((S.location.x,S.location.y,0)));cam((-.2,.1,19),(-.2,.1,0),64,dof=18.4,f=1.3)
elif kind=='contacts':
    backdrop()
    e,ww,hh=msg('+7 (915) 426-78-07',.74,K,TM,d=.5,bev=.16,padx=.62,pady=.42,r=.6);e.location=(.45,2.35,-1.7);e.rotation_euler=R(-4,-12,3)
    t=text('@',4.3,GO,'CENTER',ext=.26);t.data.bevel_depth=.1;t.data.bevel_resolution=8;t.data.offset=-.02;t.location=(.75,-.72,.5);t.rotation_euler=R(-12,-24,4)
    cam((0,.15,17),(0,.15,0),78)
elif kind=='solutions':
    # три сотрудника на трёх ступенях: путь клиента вверх
    g=emp(None,(.6,-.1,0),(-62,0,-34),'ZYX')
    for i in range(3):
        H=1.1+i*1.15;x=(i-1)*2.95;b=slab(rr(2.75,2.75,.55),H,.16,K);b.parent=g;b.location=(x,0,H/2-2)
        if i==0:
            L=emp(g,(x+.05,0,H-2+1.35),(74,0,30))
            ob('primitive_torus_add',GO,L,major_radius=.86,minor_radius=.15,major_segments=128,minor_segments=32);q=ob('primitive_uv_sphere_add',mat('l',color=(1,1,1,1),rough=.02,trans=1,ior=1.2),L,radius=1,segments=96,ring_count=48);q.scale=(.84,.84,.2)
            k=slab(rr(1.15,.3,.14),.3,.1,GO);k.parent=L;k.rotation_euler=R(0,0,-48);k.location=(.98,-1.05,0)
        elif i==1:
            for j,m in enumerate((DK,DK,GO)):
                q=slab(rr(1.9-.0*j,1.15,.36,1),.34,.11,m);q.parent=g;q.location=(x-.1+j*.1,-.1+j*.08,H-2+.24+j*.42);q.rotation_euler=R(0,0,(j-1)*7)
            for j in(-1,0,1):
                q=ob('primitive_uv_sphere_add',TW,g,radius=.13,segments=40,ring_count=20);q.location=(x+.1+j*.38,.06,H-2+1.27);q.scale=(1,1,.4)
        else: bell(g,(x,0,H-2+.34),.62,(0,0,0))
    spot((-5,6,9),(0,0,0),3200,(1,.95,.9),50);spot((7,4,7),(1,-1,0),1500,(1,.45,.2),50);cam((0,0,21),(0,0,0),67)
elif kind=='tech':
    # три слоя одного сотрудника
    g=emp(None,(.75,.05,0),(-58,0,-34),'ZYX')
    for i,(t,m,tm) in enumerate([('Инструменты',K,TM),('База знаний',O,TW),('Коммуникации',K,TM)]):
        e=emp(g,(-.0,0,-2.2+i*2.05));q=slab(rr(4.9,4.9,.8),.56,.17,m);q.parent=e
        x=text(t,.52,tm);x.parent=e;x.location=(-2.05,-1.95,.285)
        if i==1:bulb(e,-.7,160,.9);bulb(e,1.1,40,.9)
        if i==2:
            for a in range(3):
                for b in range(3):
                    hot=(a,b)==(1,1);z=slab(rr(1.02,1.02,.28),.3,.1,GO if hot else DK);z.parent=e;z.location=(-1.3+a*1.3,-.6+b*1.12,.36)
    spot((-5,6,9),(0,0,0),1500,(1,.95,.9),50);cam((0,0,21),(0,0,0),78)
area((-9,7,5),(0,0,0),6,420,(1,.97,.94),1.4);area((10,3,3.4),(1,0,0),1,520,(.93,.96,1),12);area((-2,13,9),(0,0,0),11,420,(1,1,1),2)
render(out)
