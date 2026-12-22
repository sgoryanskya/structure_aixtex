# стена сообщений: hero (одно главное) и mom (5% / половина / 95%)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
kind,lit=sys.argv[1],sys.argv[2];w,h,s=map(int,sys.argv[3:6]);out=sys.argv[6];cpu=int(sys.argv[7])
reset(w,h,s,cpu);random.seed(7);K=blackm();TK=dimt();O=orangem(.3);TW=white()
if kind=='mom':
    b=[n for n in O.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0];b.inputs['Coat Weight'].default_value=.12;b.inputs['Roughness'].default_value=.42;b.inputs['Specular IOR Level'].default_value=.2
Q="Посоветуйте, кто подключает\nинтернет в офис?"
if kind=='hero':
    rows=[["Напишу вечером","Доброе утро всем","А где документы?"],["Всем доброе утро","Продам зимнюю резину R16","Кто-нибудь был вчера?"],
    ["Обещали к пятнице","Кто-нибудь знает, когда\nпочинят лифт?","Спасибо, получилось"],["Во сколько завтра собрание?","*","Да, уже видели"],
    ["Кто потерял ключи?","Посоветуйте кружок\nпо робототехнике","Ок, понял"],["Опять нет горячей воды","Спасибо!","Парковка сегодня закрыта"],
    ["А где документы?","Во сколько завтра собрание?","Соседи, кто дома?"],["Хорошо","Обещали к пятнице","Всем доброе утро"]];offs=[.4,-.9,.5,-.25,.7,-.6,.3,.2]
else:
    T=["Нужна облачная АТС","Кто подключает интернет?","Ищем подрядчика","Посоветуйте банк","Нужен кассовый аппарат","Кто делает сайты?","Ищу бухгалтера","Где заказать доставку?","Нужна страховка","Кто ставит кондиционеры?","Ищем поставщика","Нужен юрист","Посоветуйте клинику","Кто возит грузы?"]
    rows=[[T[(r*5+c*3)%14] for c in range(6)] for r in range(11)];offs=[random.uniform(-1,1) for _ in rows]
ALL=[]
g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);y=0;gx,gy=.32,.3;n=0;tot=sum(map(len,rows));S=None
one={(4,3),(7,2),(2,3)};ordr=list(range(tot));random.shuffle(ordr);half=set(ordr[:tot//2]);dark=set(ordr[-4:])
for ri,r in enumerate(rows):
    L=[]
    for ci,t in enumerate(r):
        if t=='*': L.append((1,msg(Q,.46,O if lit=='one' else K,TW if lit=='one' else TK,d=.5,bev=.15,padx=.46,pady=.4,r=.5)))
        else:
            on=kind=='mom' and (lit!='off' and (ri,ci) in one or lit=='half' and n in half or lit=='all' and n not in dark); e=msg(t,.4,O if on else K,TW if on else TK); L.append((0,e)); 
            if on and (ri,ci) in one: bulb(e[0],-.5,60 if lit=='one' else 20,.6)
        n+=1
    H=max(q[1][2] for q in L);W=sum(q[1][1] for q in L)+gx*(len(L)-1);x=-W/2+offs[ri]
    for star,(e,ww,hh) in L:
        z=1.15 if star else random.uniform(-.25,.35)
        e.location=(x+ww/2,y-H/2+random.uniform(-.05,.05),z);e.rotation_euler=(0,0,0) if star else (random.uniform(-.05,.05),random.uniform(-.06,.06),random.uniform(-.02,.02));e.parent=g;x+=ww+gx
        if star:S=e
    ALL+=[(s,q[0],q[1],q[2],t) for (s,q),t in zip(L,r)]
    y-=H+gy
g.location=(0,-y/2,0);g.rotation_euler=(math.radians(-14),math.radians(-24),math.radians(5));bpy.context.view_layer.update()
if kind=='hero':
    P=S.matrix_world.translation.copy();c=(P.x-.75,P.y+.35,22);cam(c,(c[0],c[1],0),50*1.42,dof=(Vector(c)-P).length,f=.8)
    if lit=='one': bulb(S)
else: cam((.3,0,27),(.3,0,0),50*1.12,dof=27,f=2)
area((-10,7,4),(0,0,0),7,360,(1,.97,.94),1.4);area((10,3,3.4),(1,0,0),1,520,(.93,.96,1),12);area((-2,14,9),(0,0,0),12,420,(1,1,1),2)
import json
from bpy_extras.object_utils import world_to_camera_view as wc
sc=bpy.context.scene;bpy.context.view_layer.update();J=[]
for star,e,ww,hh,t in ALL:
    dd=.5 if star else .34;pts=[]
    for sx in(-1,1):
        for sy in(-1,1):
            for sz in(-1,1):
                v=wc(sc,sc.camera,e.matrix_world@Vector((sx*ww/2,sy*hh/2,sz*dd/2)));pts.append((round(v.x*w,1),round((1-v.y)*h,1)))
    J.append(dict(star=star,t=t,p=pts))
    if star and lit=="none":
        for k in e.children:k.hide_render=True
json.dump(J,open(out+".json","w"),ensure_ascii=False)
render(out)
