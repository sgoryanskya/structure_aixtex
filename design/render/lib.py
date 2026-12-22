import bpy,math,random,sys,os
from mathutils import Vector,Matrix
def reset(w,h,s,cpu=4):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=s; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=12; c.transmission_bounces=10; c.glossy_bounces=6; c.caustics_reflective=False; c.caustics_refractive=False; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.sample_clamp_indirect=6
    sc.render.threads_mode='FIXED'; sc.render.threads=cpu
    sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.film_transparent=True; c.film_transparent_glass=False
    sc.view_settings.view_transform='Standard'; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
    wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; b=wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value=(.02,.02,.022,1); b.inputs[1].default_value=.35
    return sc
def mat(name,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; p=[n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0]
    for a,v in k.items():
        a={'color':'Base Color','rough':'Roughness','metal':'Metallic','coat':'Coat Weight','coatr':'Coat Roughness','trans':'Transmission Weight','ior':'IOR','emit':'Emission Color','es':'Emission Strength','sss':'Subsurface Weight','sssr':'Subsurface Radius','ssss':'Subsurface Scale','spec':'Specular IOR Level'}[a]
        p.inputs[a].default_value=v
    return m
def rr(w,h,r,tail=0,n=14):
    """контур сообщения: скруглённый прямоугольник с хвостиком слева внизу (tail=1) или справа (tail=-1)"""
    pts=[]; r=min(r,h/2-.001)
    def arc(cx,cy,a0,a1,rad=r):
        for i in range(n+1):
            a=math.radians(a0+(a1-a0)*i/n); pts.append((cx+rad*math.cos(a),cy+rad*math.sin(a)))
    s=.09
    arc(w/2-r,h/2-r,90,0)
    if tail==-1: arc(w/2-s,-h/2+s,0,-90,s)
    else: arc(w/2-r,-h/2+r,0,-90)
    if tail==1: arc(-w/2+s,-h/2+s,270,180,s)
    else: arc(-w/2+r,-h/2+r,270,180)
    arc(-w/2+r,h/2-r,180,90)
    return pts
def slab(pts,d,bev,m,name='b'):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=max(0,d/2-bev); c.bevel_depth=bev; c.bevel_resolution=7; c.offset=-bev
    s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
    for i,(x,y) in enumerate(pts): s.points[i].co=(x,y,0,1)
    o=bpy.data.objects.new(name,c); bpy.context.collection.objects.link(o); c.materials.append(m)
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o2=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o2); bpy.data.objects.remove(o)
    for p in me.polygons: p.use_smooth=True
    try: me.set_sharp_from_angle(angle=math.radians(50))
    except Exception: pass
    return o2
_f=None
def text(t,size,m,al='LEFT',lh=1.18,ext=.004):
    global _f
    try: _f.name
    except Exception: _f=bpy.data.fonts.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'it.ttf'))
    c=bpy.data.curves.new('t','FONT'); c.body=t; c.font=_f; c.size=size; c.align_x=al; c.align_y='CENTER'; c.space_line=lh; c.space_character=.985; c.extrude=ext; c.materials.append(m)
    o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); bpy.context.view_layer.update(); return o
def area(loc,target,size,power,color=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=color; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def cam(loc,target,lens,roll=0,dof=None,f=2.8):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc
    v=(Vector(target)-Vector(loc)).normalized(); rx=v.cross(Vector((0,1,0))).normalized(); up=rx.cross(v); q=Matrix((rx,up,-v)).transposed().to_quaternion(); o.rotation_euler=(q.to_matrix()@Matrix.Rotation(math.radians(roll),3,'Z')).to_euler(); bpy.context.scene.camera=o
    if dof: c.dof.use_dof=True; c.dof.focus_distance=dof; c.dof.aperture_fstop=f
    return o
def msg(t,size,mb,mt,d=.34,bev=.1,tail=1,padx=.34,pady=.27,r=.36,ext=.004):
    """сообщение с настоящим текстом; возвращает пустышку-родителя и ширину/высоту"""
    x=text(t,size,mt,ext=ext); w=x.dimensions.x+2*padx; h=x.dimensions.y+2*pady; h=max(h,size*1.0+2*pady)
    b=slab(rr(w,h,r,tail),d,bev,mb); e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e)
    bb=[Vector(v) for v in x.bound_box]; cy=(min(v.y for v in bb)+max(v.y for v in bb))/2; x0=min(v.x for v in bb)
    x.location=(-w/2+padx-x0,-cy,d/2+ext*.6); x.parent=e; b.parent=e; return e,w,h
def blackm(): return mat('k',color=(.012,.012,.013,1),rough=.55,coat=.1,coatr=.25,spec=.28)
def orangem(es=.3): return mat('o',color=(1,.125,.008,1),rough=.22,coat=.7,coatr=.06,trans=.25,ior=1.42,emit=(1,.125,.004,1),es=es)
def render(out): bpy.context.scene.render.filepath=out; bpy.ops.render.render(write_still=True)

def bulb(par,z=-.75,e=170,r=.9):
    pl=bpy.data.lights.new('p','POINT');pl.energy=e;pl.color=(1,.2,.03);pl.shadow_soft_size=r;o=bpy.data.objects.new('p',pl);bpy.context.collection.objects.link(o);o.parent=par;o.location=(0,0,z);o.visible_camera=False;o.visible_transmission=False;o.visible_glossy=False
def white(on=1): return mat('tw',color=(1,1,1,1) if on else (.09,.09,.088,1),rough=.5,emit=(1,1,1,1),es=.75 if on else .075)
def dimt(): return mat('tk',color=(.09,.09,.088,1),rough=.9,spec=0,emit=(1,1,.97,1),es=.075)
