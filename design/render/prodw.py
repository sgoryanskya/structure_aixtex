import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
kind=sys.argv[1];w,h,s=map(int,sys.argv[2:5]);out=sys.argv[5];cpu=int(sys.argv[6])
sc=reset(w,h,s,cpu);random.seed(3);K=blackm();TK=dimt();O=orangem(.3);TW=white()
g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g)
def ob(prim,m,par=None,smooth=1,**k):
    getattr(bpy.ops.mesh,prim)(**k);o=bpy.context.object;o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=bool(smooth)
    if par:o.parent=par
    return o
def rowwall(rows,offs,gx=.28,gy=.28,size=.4):
    y=0;P=[]
    for r,off in zip(rows,offs):
        L=[(t.startswith('*'),msg(t.lstrip('*'),size,O if t[0]=='*' else K,TW if t[0]=='*' else TK)) for t in r];H=max(q[1][2] for q in L);W=sum(q[1][1] for q in L)+gx*(len(L)-1);x=-W/2+off
        for hot,(e,ww,hh) in L:
            e.location=(x+ww/2,y-H/2,.55 if hot else random.uniform(-.12,.16));e.parent=g;x+=ww+gx
            if hot:P.append(e);bulb(e,-.5,70,.6)
        y-=H+gy
    g.location=(0,-y/2,0);return P
if kind=='scout':
    P=rowwall([["Кто потерял ключи?","Спасибо!","Парковка сегодня закрыта"],["Добрый вечер, соседи","Обещали к пятнице","Спасибо!","Лифт починили?"],["Ищу попутчика до дачи","Продам зимнюю резину R16","А где записаться?"],["Кто на субботник?","Ок, понял","*Кого посоветуете?","Хорошо","Собрание в среду"],["Отдам детскую коляску","Во сколько завтра собрание?","Уже привезли?"],["Воду отключат в десять","Всем доброе утро","Напишу","Нашли котёнка"],["Спасибо, помогло","Когда включат отопление?","Договорились"]],[.4,-.5,-.35,.1,.25,-.3,.2])
    g.rotation_euler=(math.radians(-20),math.radians(-18),math.radians(4));bpy.context.view_layer.update()
    M=mat('ring',color=(.02,.02,.021,1),rough=.22,metal=.0,coat=1,coatr=.05);R=1.95
    L=bpy.data.objects.new('L',None);bpy.context.collection.objects.link(L)
    ob('primitive_torus_add',M,L,major_radius=R,minor_radius=.17,major_segments=128,minor_segments=32)
    gl=mat('gl',color=(1,1,1,1),rough=0,trans=1,ior=1.22);b=ob('primitive_uv_sphere_add',gl,L,radius=1,segments=96,ring_count=48);b.scale=(R*.97,R*.97,.34)
    hd=ob('primitive_cylinder_add',M,L,radius=.2,depth=2.7,vertices=48);hd.rotation_euler=(math.radians(90),0,math.radians(38));a=math.radians(38);hd.location=(math.sin(a)*(R+1.45),-math.cos(a)*(R+1.45),0)
    bv=hd.modifiers.new('b','BEVEL');bv.width=.09;bv.segments=6
    c=P[0].matrix_world.translation;L.location=(c.x+.05,c.y,c.z+1.9);L.rotation_euler=(math.radians(-12),math.radians(-10),0)
    cam((.5,-.3,20),(.5,-.3,0),88*.902,dof=17.6,f=1.6)
elif kind=='vop':
    N=['Анна','Сергей','Ирина','Олег','Мария','Павел','Ольга','Денис','Елена','Игорь','Юлия','Артём'];k=0;rows=[]
    A={(5,2):'*Да, расскажите',(3,3):'*Сколько стоит?',(7,3):'*Да, удобно',(2,2):'*Давайте'}
    for r in range(11):
        row=[]
        for c in range(6): row.append(A.get((r,c)) or f'Добрый день, {N[k%12]}!');k+=1
        rows.append(row)
    rowwall(rows,[(.7 if r%2 else -.7) for r in range(11)],.3,.3)
    g.rotation_euler=(math.radians(-40),math.radians(-6),math.radians(17));bpy.context.view_layer.update()
    cam((-.1,.3,19),(-.1,.3,0),70*.902,dof=18.3,f=1.1)
else:
    # за звонком пустая тёмная стена: пятно света и настоящая тень, акцент на звонке
    bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,-3.2));bpy.context.object.data.materials.append(mat('bk',color=(.017,.016,.0155,1),rough=.8,spec=.15))
    def spot(loc,to,e,col,ang):
        l=bpy.data.lights.new('s','SPOT');l.energy=e;l.color=col;l.spot_size=math.radians(ang);l.spot_blend=1;l.shadow_soft_size=1.1;o=bpy.data.objects.new('s',l);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    spot((-5,6,9),(.6,-.4,-3.2),4200,(1,.93,.88),40);spot((1.5,-7,1.5),(.6,-1.6,-3.2),1100,(1,.3,.08),80)
    e,ww,hh=msg("23:40",1.55,K,mat('tt',color=(.42,.42,.41,1),rough=.7),d=.5,bev=.16,padx=.6,pady=.5,r=.6);e.location=(-.15,1.5,-1.9);e.rotation_euler=(math.radians(-4),math.radians(-10),math.radians(3))
    B=bpy.data.objects.new('B',None);bpy.context.collection.objects.link(B)
    # купол звонка телом вращения
    import bmesh
    prof=[(0,1.5),(.35,1.47),(.75,1.34),(1.12,1.1),(1.4,.76),(1.56,.4),(1.63,.14),(1.76,.04),(1.76,-.03),(1.6,-.05),(1.5,.02)]
    def lathe(prof,m,sub=3):
        me=bpy.data.meshes.new('l');n=96;vs=[];fs=[]
        for r,z in prof:
            for i in range(n):a=2*math.pi*i/n;vs.append((max(r,.0005)*math.cos(a),max(r,.0005)*math.sin(a),z))
        for j in range(len(prof)-1):
            for i in range(n):fs.append((j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n))
        me.from_pydata(vs,[],fs);me.materials.append(m);o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o)
        for p in me.polygons:p.use_smooth=True
        md=o.modifiers.new('s','SUBSURF');md.levels=md.render_levels=2;o.parent=B;return o
    oo=mat('ob',color=(1,.125,.008,1),rough=.2,coat=1,coatr=.03,emit=(1,.12,.004,1),es=.3)
    lathe(prof,oo);D=mat('d',color=(.02,.02,.021,1),rough=.3,coat=.8,coatr=.06)
    lathe([(0,.0),(.13,0),(.13,.3),(.13,.34),(.0,.36)],D).location=(0,0,1.42);lathe([(0,.18),(.22,.17),(.34,.1),(.36,0),(.3,-.08),(0,-.09)],D).location=(0,0,1.82)
    lathe([(0,.1),(1.7,.1),(1.86,.06),(1.92,-.06),(1.92,-.3),(1.86,-.4),(0,-.41)],D).location=(0,0,-.2)
    B.rotation_euler=(math.radians(-66),0,0);B.rotation_euler=(math.radians(-62),math.radians(0),math.radians(-9));B.location=(.35,-1.35,.4)
    cam((0,.25,17),(0,.25,0),92*.902)
area((-9,7,5),(0,0,0),6,420,(1,.97,.94),1.4);area((10,3,3.4),(1,0,0),1,520,(.93,.96,1),12);area((-2,13,9),(0,0,0),11,420,(1,1,1),2)
render(out)
