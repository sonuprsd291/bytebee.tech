import sys,random,math; sys.path.insert(0,'/tmp/r3d'); from lib import *
S=int(sys.argv[2]) if len(sys.argv)>2 else 20; RES=(1600,840) if S>40 else (640,336); n=sys.argv[1]
O=f'/tmp/r3d/out/{n}.png'
def cams2(e,z,b,f):
    for y in(6.4,4.3): lens(e,-2.3,y,.85,z,f)
def dark(): reset(ws=.05); cyc('#26262b',.75); area((-11,-14,26),(5,0,8),12,3800); area((20,-4,14),(5,0,8),4,2400,'#ffd9a0',18)
def yellow(): reset('#fff2d8',.45); cyc('#ffcf0a',.7); area((-11,-14,26),(5,0,8),12,3800); area((20,-4,14),(5,0,8),4,2400,'#ffffff',18); area((2,8,30),(2,26,10),22,7000)
def light(): reset('#ffffff',.35); cyc('#f1ebdf',.7); area((-11,-14,26),(5,0,8),12,3800); area((20,-4,14),(5,0,8),4,2400,'#ffffff',18); area((2,8,30),(2,26,10),22,7000)
def shot(tx=1.0,shift=(.1,0),z=8.0,f=58): render(O,(0,-58,10.5),(tx,0,z),f,None,None,S,RES,shift)
if n=='health':   # phone back with a glowing battery cell floating in front
    dark(); phone((8.6,4,8.05),(-4,0,-22),back='#17171a',frame='#9a9aa0',cams=cams2,rough=.3)
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); e.location=(2.6,-2,7.0); e.rotation_euler=(R(86),0,R(-18))
    slab(5.6,11,.9,.9,.12,mat('#cfcfd4',.25,.9),e); slab(4.8,10.2,.1,.6,.03,mat('#050506',.1,coat=1),e,(0,0,.46))
    for i in range(5): slab(4.1,1.6,.16,.35,.05,mat('#ffb21a' if i<4 else '#2c2c30',.3,emit=3.2 if i<4 else 0),e,(0,-3.9+i*1.95,.54))
    slab(1.7,.5,.7,.15,.06,mat('#d9a441',.25,1),e,(0,5.75,0)); area((9,14,8),(9,26,8),10,9000,'#ff9a00'); shot()
if n=='ceir':     # locked phone behind a padlock
    yellow(); phone((8.6,3,8.05),(-4,0,20),screen='dark',frame='#8d8d92')
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); e.location=(3.6,-4,5.2); e.rotation_euler=(R(86),0,R(-14))
    m=mat('#1b1b1f',.25,.9,coat=.5); slab(7,6,2.2,1.0,.3,m,e); g=mat('#dcdce0',.12,1)
    bpy.ops.mesh.primitive_torus_add(major_radius=2.2,minor_radius=.48,major_segments=96,minor_segments=32); t=bpy.context.object; t.data.materials.append(g); t.parent=e; t.location=(0,4.4,0)
    for p in t.data.polygons: p.use_smooth=True
    for x in(-2.2,2.2): cyl(.48,2.6,g,e,(x,3.4,0),(90,0,0))
    cyl(.8,.3,mat('#ffb21a',.25,1),e,(0,.4,1.12)); slab(.55,1.9,.3,.2,.05,mat('#ffb21a',.25,1),e,(0,-.8,1.12)); shot()
if n=='refurb':   # two phones, one worn with a new screen layer lifting
    light(); phone((9.6,4,8.05),(-4,0,18),back='#8fa6b8',frame='#c4c9d2',cams=cams2,rough=.35)
    e=phone((3.4,-1,8.05),(-4,0,-20),screen='green',frame='#b9b9c0')
    g=slab(W-.1,H-.1,.1,1.2,.03,mat('#ffffff',.02,trans=1,ior=1.3),e,(-2.2,0,2.6),(0,-14,0)); shot()
if n=='amoled':   # half warm half dark panels side by side
    dark(); phone((3.2,-1,8.05),(-4,0,-18),screen='violet',frame='#9a9aa0'); phone((10.6,1.5,8.05),(-4,0,-18),screen='green',frame='#9a9aa0',sstr=.55)
    area((8,14,9),(8,26,9),9,9000,'#8b5cff'); shot(1.4)
