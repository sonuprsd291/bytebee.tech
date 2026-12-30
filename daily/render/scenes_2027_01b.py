exec(open('/tmp/r3d/s1.py').read().split("if n=='health'")[0])
def E(loc,rot):
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); e.location=loc; e.rotation_euler=[R(a) for a in rot]; return e
def cable(pts,r,m):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=8; s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for b,p in zip(s.bezier_points,pts): b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
    c.materials.append(m); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o)
def torus(R1,r,m,p,loc,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R1,minor_radius=r,major_segments=96,minor_segments=24); t=bpy.context.object; t.data.materials.append(m); t.parent=p; t.location=loc; t.rotation_euler=[R(a) for a in rot]
    for f in t.data.polygons: f.use_smooth=True
if n=='pbank':
    yellow(); phone((10,4,8.05),(-4,0,18),screen='blue',frame='#c9c9cc')
    e=E((3.6,-1,7.2),(86,0,-20)); slab(8,14.2,2.6,1.3,.45,mat('#1c1d22',.42,coat=.2),e)
    for i in range(4): cyl(.2,.08,mat('#fff3d0' if i<3 else '#3a3a3e',.3,emit=2.5 if i<3 else 0),e,(-1.2+i*.8,4.9,1.32),bev=.01)
    for x,w in((-2.1,1.9),(.3,1.5),(2.4,1.0)): slab(w,.12,.7,.05,.02,mat('#e8a200' if x<0 else '#8d8d92',.3,.6),e,(x,7.08,0),(90,0,0))
    cable([(4.3,-1.2,14.4),(6.4,-2.5,16.2),(9.8,-1.5,12),(9.6,-1,3),(10,3.4,.5)],.2,mat('#f3f1ea',.5)); shot(1.0,(.1,0),8.4,56)
if n=='chips':
    dark()
    for x,y,rz,c,g in((2.4,-1,-16,'#b9202e','#ff5a3c'),(9.8,2.5,16,'#d98a00','#ffb21a')):
        e=E((x,y,7.6),(80,0,rz)); slab(6.6,6.6,.5,.35,.08,mat('#14261f',.45,coat=.3),e); slab(5.2,5.2,.5,.3,.12,mat('#26262a',.28,.85),e,(0,0,.45)); slab(3.4,3.4,.12,.25,.05,mat(c,.25,.5,coat=.6),e,(0,0,.74))
        au=mat('#e2b04a',.2,1)
        for i in range(12):
            for s in(-1,1): slab(.28,.55,.14,.04,.02,au,e,(-3.02+i*.55,s*3.02,.28)); slab(.55,.28,.14,.04,.02,au,e,(s*3.02,-3.02+i*.55,.28))
    area((3,12,8),(2,26,8),8,7000,'#ff3b2e'); area((12,14,8),(13,26,8),8,7000,'#ff9a00'); shot(1.0,(.1,0),7.6,60)
if n=='spam':
    light(); e=phone((7.4,3,8.05),(-4,0,-14),screen='dark',frame='#8d8d92')
    h=mat('#e23b2e',.3,coat=.6); k=E((6.0,-3.5,8.4),(84,0,-14))
    torus(4.1,.55,h,k,(0,0,0)); slab(7.4,1.1,1.0,.3,.2,h,k,(0,0,0),(0,0,-45))
    w=mat('#f7f6f2',.3,coat=.5); g=E((0,0,0),(0,0,0)); g.parent=k; g.location=(0,0,-.9); g.rotation_euler=(0,0,R(35))
    slab(1.35,4.4,.9,.6,.3,w,g); 
    for s in(-1,1): slab(2.0,1.5,1.1,.5,.3,w,g,(.55,s*1.95,0))
    shot(1.0,(.1,0),8.0,58)
if n=='water':
    reset('#dcefff',.4); cyc('#0f5fa8',.6); area((-11,-14,26),(5,0,8),12,4200); area((20,-4,14),(5,0,8),4,2400,'#ffffff',18); area((2,8,30),(2,26,10),22,6000,'#8fd0ff')
    e=phone((6.6,0,8.05),(-6,0,-16),screen='blue',frame='#c9c9cc'); random.seed(7); wm=mat('#ffffff',.02,trans=1,ior=1.33)
    for i in range(70):
        x,y=random.uniform(-3.3,3.3),random.uniform(-7.4,7.4); r=random.choice([.1,.14,.2,.3,.42]); ball(r,wm,e,(x,y,T/2+.07),(1,random.uniform(1,1.35),.45))
    for i in range(26): ball(random.uniform(.12,.42),wm,None,(random.uniform(-3,17),random.uniform(-6,2),random.uniform(1,17)))
    p=slab(26,9,.12,4,.05,wm,None,(7,-1,.08)); shot(1.0,(.1,0),8.0,58)
