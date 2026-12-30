import sys,random; sys.path.insert(0,'/tmp/r3d'); from lib import *
def c_iqoo(e,z,b,f):
    slab(3.7,3.7,.28,1.0,.09,f,e,(-1.5,5.7,z+.1)); slab(3.45,3.45,.05,.9,.02,mat('#0a0a0c',.12,coat=1),e,(-1.5,5.7,z+.25))
    for x,y in((-2.35,6.55),(-.65,6.55),(-2.35,4.85)): lens(e,x,y,.72,z+.24,f)
    cyl(.26,.05,mat('#fff3d0',.3,emit=1.5),e,(-.65,4.85,z+.29),bev=.01)
def c_xiaomi(e,z,b,f):
    slab(6.9,4.5,.3,1.0,.1,f,e,(0,5.45,z+.1)); slab(6.7,4.3,.05,.92,.02,mat('#030304',.06,coat=1),e,(0,5.45,z+.26))
    slab(6.5,4.1,.02,.86,0,imgmat('/tmp/r3d/scr/rear.png',6.5,4.1,1.3),e,(0,5.45,z+.295))
    for y in(6.45,4.45): lens(e,-2.25,y,.86,z+.27,f)
def c_oppo(e,z,b,f):
    slab(2.5,5.6,.26,1.2,.1,f,e,(-2.05,4.7,z+.1)); slab(2.3,5.4,.05,1.12,.02,mat('#0b0b0d',.12,coat=1),e,(-2.05,4.7,z+.23))
    for y,r in((6.3,.88),(4.35,.88),(2.75,.55)): lens(e,-2.05,y,r,z+.22,f)
def c_two(e,z,b,f):
    for y in(6.4,4.3): lens(e,-2.3,y,.85,z,f)
def c_bar(e,z,b,f):
    slab(6.4,1.9,.26,.95,.1,mat(b,.25,coat=.6),e,(0,6,z+.1))
    for x in(-2.2,-.5): lens(e,x,6,.7,z+.22,f)
    cyl(.25,.05,mat('#fff3d0',.3,emit=1.5),e,(1.1,6,z+.25),bev=.01)
def c_round(e,z,b,f):
    cyl(2.3,.28,f,e,(0,4.9,z+.1)); cyl(2.12,.05,mat('#0a0a0c',.12,coat=1),e,(0,4.9,z+.25))
    for x,y in((-.85,5.6),(.85,5.6),(0,4.0)): lens(e,x,y,.68,z+.24,f)
S=int(sys.argv[2]) if len(sys.argv)>2 else 96; RES=(1600,840) if S>40 else (800,420); n=sys.argv[1]
O=f'/tmp/r3d/out/{n}_c.png'
def wall(p=5200,c='#ffffff'): area((2,8,30),(2,26,10),22,p,c)
def studio(cx=5,warm='#ffd9a0'):
    area((cx-16,-14,26),(cx,0,8),12,3800); area((cx+15,-4,14),(cx,0,8),4,2400,warm,18); area((cx-13,3,12),(cx,0,9),2.5,1500,'#ffffff',18)
if n=='iqoo':
    reset(); cyc('#26262b',.75); studio()
    phone((8.6,3,8.05),(-3,0,24),screen='amber',frame='#6b6b70'); phone((3.4,-1.5,8.03),(-4,0,-20),back='#3a3d46',frame='#b9b9c0',cams=c_iqoo,rough=.5)
    area((6,15,9),(6,26,9),10,9500,'#ff9a00'); area((-9,-16,12),(3.4,0,8),7,1500,'#ffffff',22); area((3,-30,18),(5,0,8),14,1800)
    render(O,(0,-58,10.5),(1.0,0,8.15),58,2.2,(3.4,-2,9),S,RES)
if n=='oneplus':
    reset(ws=.02); cyc('#2a2a2f',.8)
    phone((5,0,8.05),(-2,0,-16),back='#0d0d0f',frame='#9a9aa0',cams=c_two,rough=.25)
    area((5,14,9),(5,26,9),9,20000,'#ffa000'); area((13.5,5,10),(5,0,9),1.0,1300,'#ffd08a',8); area((-3.5,5,10),(5,0,9),1.0,1000,'#ffd08a',8); area((-2,-22,24),(5,0,9),7,9000)
    render(O,(0,-58,10.5),(1.0,0,8.15),58,None,None,S,RES,(0.112,0))
if n=='upcoming':
    reset('#fff2d8',.5); cyc('#ffcf0a',.7); studio(4,'#ffffff'); wall(7500)
    cs=[('amber',None,None,'#c9c9cc'),(None,'#e9e4da',c_bar,'#d8d2c6'),('blue',None,None,'#55565c'),(None,'#8e1f2c',c_two,'#b04a50'),('violet',None,None,'#c9c9cc'),(None,'#20342c',c_round,'#5c6b63')]
    for i,(s,b,c,f) in enumerate(cs): phone((1.2+i*3.75,-3+i*2.6,8.03),(-3,0,-34),screen=s,back=b or '#222',cams=c,frame=f)
    render(O,(-1,-60,13),(2.6,0,7.9),54,None,None,S,RES,(0.157,0))
if n=='xiaomi':
    reset('#ffffff',.35); cyc('#f1ebdf',.7); studio(5,'#ffffff'); wall(7000)
    phone((8.9,3.2,8.05),(-3,0,22),screen='amber',frame='#c8c8cc'); phone((3.4,-1.5,8.03),(-4,0,-18),back='#7a1220',frame='#a8323f',cams=c_xiaomi,rough=.3)
    render(O,(0,-58,10.5),(1.0,0,8.15),58,2.4,(3.4,-2,9),S,RES)
if n=='budget':
    reset('#fff2d8',.45); cyc('#ffcf0a',.7); studio(5,'#ffffff'); wall(7500)
    phone((4.6,1.5,8.05),(-6,0,-18),back='#20222a',frame='#888a92',cams=c_oppo); phone((9.6,4.5,8.05),(-6,0,16),screen='blue',frame='#c9c9cc')
    g=mat('#e2a21c',.22,1); random.seed(4)
    for x,y,k in((-.8,-5.2,7),(2.2,-7.2,4),(9.8,-4.4,5),(12.6,-2.4,9)):
        for i in range(k): cyl(1.35,.3,g,None,(x+random.uniform(-.07,.07),y+random.uniform(-.07,.07),.16+i*.315),(0,0,random.uniform(0,90)),bev=.05)
        text('₹',1.7,mat('#9a6306',.3,1),(x,y,.16+k*.315-.13),(0,0,0),.03,'/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
    o=cyl(1.35,.3,g,None,(6.2,-8,1.36),(82,0,-12),bev=.05); t=text('₹',1.7,mat('#9a6306',.3,1),(6.2+.04,-8.17,1.39),(82,0,-12),.03,'/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
    render(O,(0,-60,13),(1.0,0,7.4),58,None,None,S,RES,(0.135,0))
if n=='oppo':
    reset('#ffffff',.3); cyc('#f1ebdf',.7); studio(5,'#ffffff'); wall(7000)
    phone((9.4,3,8.05),(-3,0,-22),back='#cfd8e6',frame='#c4c9d2',cams=c_oppo,rough=.3); phone((3.0,-1,8.05),(-3,0,-22),back='#f2b632',frame='#caa04a',cams=c_oppo,rough=.3)
    render(O,(0,-58,10.5),(1.0,0,8.15),58,2.6,(3,-1.5,9),S,RES)
if n=='battery':
    reset(ws=.3); cyc('#26262b',.75); studio(6); area((6,-26,14),(6,0,7),16,6000)
    random.seed(2)
    def cell(x,y,rz,gold):
        e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); e.location=(x,y,6.2); e.rotation_euler=(R(90),0,R(rz))
        slab(6.6,.7,2.7,.3,.1,mat('#dcdce0',.4,.6),e,(0,5.75,0)); slab(6.6,.5,2.7,.22,.1,mat('#dcdce0',.4,.6),e,(0,-5.7,0))
        for tx in(-1.5,1.5): slab(1.3,.9,.35,.1,.05,mat('#d9a441' if tx<0 else '#c9c9cc',.25,1),e,(tx,6.5,0))
        gm=mat('#5a5c64',.3,.3); au=mat('#ffb000',.2,1); hot=mat('#ffb21a',.3,emit=3)
        for ix in range(8):
            for iy in range(14):
                for iz in range(3):
                    px=-2.62+ix*.75+(iy%2)*.37-.18; py=-5.0+iy*.77; 
                    if abs(px)>2.9: continue
                    k=random.random(); s=gold and k<.3
                    ball(.33 if not s else .42,(hot if k<.045 else au) if s else gm,e,(px,py,-.78+iz*.78))
    cell(1.2,1,-14,False); cell(9.0,-1,-14,True)
    area((9,14,8),(9,26,8),10,9000,'#ff9a00')
    render(O,(0,-58,11),(1.6,0,7.0),60,None,None,S,RES,(0.102,0))
