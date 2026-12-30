import bpy,bmesh,math
from mathutils import Vector,Euler
R=math.radians
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def reset(world='#050506',ws=.25):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True
    b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    b.inputs[0].default_value=lin(world); b.inputs[1].default_value=ws
def mat(col,rough=.35,metal=0,coat=0,emit=0,trans=0,ior=1.5,noise=0):
    m=bpy.data.materials.new('m'); m.use_nodes=True; n=m.node_tree.nodes; p=next(x for x in n if x.type=='BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value=lin(col); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.04; p.inputs['Transmission Weight'].default_value=trans; p.inputs['IOR'].default_value=ior
    if emit: p.inputs['Emission Color'].default_value=lin(col); p.inputs['Emission Strength'].default_value=emit
    if noise:
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=60; bu=n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=noise; bu.inputs['Distance'].default_value=.02
        m.node_tree.links.new(t.outputs[0],bu.inputs['Height']); m.node_tree.links.new(bu.outputs[0],p.inputs['Normal'])
    return m
def imgmat(path,w,h,strength=1.0):
    m=bpy.data.materials.new('s'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=next(x for x in N if x.type=='BSDF_PRINCIPLED')
    c=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/w,1/h,1); mp.inputs['Location'].default_value=(.5,.5,0)
    t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(path); t.extension='EXTEND'
    L.new(c.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],t.inputs[0]); L.new(t.outputs[0],p.inputs['Emission Color'])
    p.inputs['Base Color'].default_value=(0,0,0,1); p.inputs['Emission Strength'].default_value=strength; p.inputs['Roughness'].default_value=.3; p.inputs['Specular IOR Level'].default_value=.12
    return m
def obj(me,m,parent=None,loc=(0,0,0),rot=(0,0,0)):
    o=bpy.data.objects.new('o',me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    o.parent=parent; o.location=loc; o.rotation_euler=[R(a) for a in rot]; return o
def slab(w,h,t,r,bev,m,parent=None,loc=(0,0,0),rot=(0,0,0),seg=14):
    bm=bmesh.new(); vs=[]
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(seg+1):
            a=R(a0+90*i/seg); vs.append(bm.verts.new((cx+r*math.cos(a),cy+r*math.sin(a),-t/2)))
    f=bm.faces.new(vs); f.normal_update()
    e=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,0,t),verts=[v for v in e['geom'] if isinstance(v,bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if bev:
        ed=[x for x in bm.edges if abs(x.verts[0].co.z-x.verts[1].co.z)<1e-6]
        bmesh.ops.bevel(bm,geom=ed,offset=bev,segments=5,profile=.5,affect='EDGES',clamp_overlap=True)
    me=bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth=abs(p.normal.z)<.999
    return obj(me,m,parent,loc,rot)
def cyl(r,t,m,parent=None,loc=(0,0,0),rot=(0,0,0),bev=.03,n=72):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r,depth=t)
    if bev: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)<1e-6],offset=bev,segments=4,profile=.5,affect='EDGES')
    me=bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth=abs(p.normal.z)<.999
    return obj(me,m,parent,loc,rot)
def ball(r,m,parent=None,loc=(0,0,0),sc=(1,1,1)):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=r); me=bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth=True
    o=obj(me,m,parent,loc); o.scale=sc; return o
def lens(p,x,y,r,z,ring):
    cyl(r,.22,ring,p,(x,y,z+.11)); cyl(r*.86,.05,mat('#020203',.05,coat=1),p,(x,y,z+.215),bev=.01)
    cyl(r*.55,.03,mat('#15151b',.2,metal=.8),p,(x,y,z+.24),bev=.01); cyl(r*.46,.03,mat('#020204',.03,coat=1),p,(x,y,z+.255),bev=.01)
    ball(r*.34,mat('#1b2a6a',.02,coat=1,metal=.6),p,(x,y,z+.245),(1,1,.25))
W,H,T=7.5,16,.82
def phone(loc,rot,back='#1b1b1f',frame='#8d8d92',screen=None,cams=None,rough=.38,sstr=1.1,scale=1):
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); e.rotation_mode='XYZ'
    e.location=loc; e.rotation_euler=(R(90+rot[0]),R(rot[1]),R(rot[2])); e.scale=(scale,)*3
    fm=mat(frame,.22,1); slab(W,H,T,1.25,.16,fm,e)
    for y,l in((3.6,1.1),(1.2,1.9)): slab(.12,l,.24,.05,.02,fm,e,(W/2+.04,y,0))
    if screen:
        slab(W-.16,H-.16,.06,1.18,.02,mat('#030304',.05,coat=1),e,(0,0,T/2+.015))
        slab(W-.42,H-.42,.02,1.05,0,imgmat(f'/tmp/r3d/scr/{screen}.png',W-.42,H-.42,sstr),e,(0,0,T/2+.05))
    else:
        slab(W-.14,H-.14,.08,1.19,.035,mat(back,rough,coat=.35),e,(0,0,T/2+.015)); z=T/2+.05
        if cams: cams(e,z,back,fm)
    return e
def area(loc,tgt,size,power,col='#ffffff',sy=None):
    d=bpy.data.lights.new('a','AREA'); d.energy=power; d.color=lin(col)[:3]; d.size=size; 
    if sy: d.shape='RECTANGLE'; d.size_y=sy
    o=bpy.data.objects.new('a',d); bpy.context.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
def cyc(col,rough=.5,z=0,back=26,coat=0,r=9):
    bm=bmesh.new(); pr=[(-60,z)]+[(back-r+r*math.sin(R(a)),z+r-r*math.cos(R(a))) for a in range(0,91,5)]+[(back,z+90)]
    a=[bm.verts.new((-120,y,q)) for y,q in pr]; b=[bm.verts.new((120,y,q)) for y,q in pr]
    for i in range(len(pr)-1): bm.faces.new((a[i],b[i],b[i+1],a[i+1]))
    me=bpy.data.meshes.new('cyc'); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth=True
    return obj(me,mat(col,rough,coat=coat))
def text(s,size,m,loc,rot=(90,0,0),ext=.1,font='/tmp/r3d/sg.ttf',align='CENTER'):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.size=size; c.extrude=ext; c.bevel_depth=.02; c.align_x=align; c.align_y='CENTER'
    try: c.font=bpy.data.fonts.load(font)
    except Exception: pass
    return obj(c,None,None,loc,rot) if not c.materials.append(m) else None
def render(out,cam,tgt,lens_=70,fstop=None,focus=None,samples=96,res=(1600,840),shift=(0,0),look='AgX - Medium High Contrast',exp=0):
    s=bpy.context.scene; d=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',d); bpy.context.collection.objects.link(o); s.camera=o
    o.location=cam; o.rotation_euler=(Vector(tgt)-Vector(cam)).to_track_quat('-Z','Y').to_euler(); d.lens=lens_; d.shift_x,d.shift_y=shift; d.clip_end=1000
    if fstop: d.dof.use_dof=True; d.dof.aperture_fstop=fstop; d.dof.focus_distance=(Vector(focus or tgt)-Vector(cam)).length
    s.render.engine='CYCLES'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.max_bounces=8; s.cycles.sample_clamp_indirect=8
    s.view_settings.view_transform='Khronos PBR Neutral'; s.view_settings.exposure=exp
    s.render.resolution_x,s.render.resolution_y=res; s.render.filepath=out; bpy.ops.render.render(write_still=True)
