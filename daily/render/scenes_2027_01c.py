exec(open('/tmp/r3d/s2.py').read().split("if n=='pbank'")[0])
def simchip(e,m,g,sc=1):
    slab(4.2*sc,3.4*sc,.18,.5*sc,.05,g,e,(0,0,0)); 
    for x in(-1.0,1.0): slab(.09*sc,3.3*sc,.06,.02,0,m,e,(x*sc,0,.1))
    for y in(-.6,.6):
        for s in(-1,1): slab(1.05*sc,.09*sc,.06,.02,0,m,e,(s*1.55*sc,y*sc,.1))
if n=='esim':
    dark(); phone((9.6,4,8.05),(-4,0,16),screen='violet',frame='#9a9aa0')
    e=E((3.2,-2,8.2),(84,0,-20)); b=mat('#f3f1ea',.35,coat=.3); slab(8,10.6,.35,.8,.1,b,e); k=E((0,0,0),(0,0,0)); k.parent=e; k.location=(0,-1.6,.26); simchip(k,mat('#6b4306',.5),mat('#f0b437',.35,.25,coat=.5),1.25)
    area((8,14,9),(8,26,9),9,9000,'#8b5cff'); shot()
if n=='gan':
    yellow()
    def plug(x,y,s,c,rz):
        e=E((x,y,2.9*s+.9*s),(90,0,rz)); slab(5.4*s,7.2*s,4.4*s,.9*s,.35,mat(c,.4,coat=.2),e)
        for px in(-1.2,1.2): cyl(.32*s,2.2*s,mat('#d5d5d8',.15,1),e,(px*s,4.6*s,0),(90,0,0))
        for i in range(2): slab(2.0*s,.75*s,.12,.36*s,.03,mat('#08080a',.3),e,(0,(-1.2-i*1.5)*s,2.24*s))
    plug(10.4,4,1.45,'#e9e6de',14); plug(3.4,-3,.85,'#17171a',-16); shot(1.0,(.1,0),7.2,60)
if n=='buds':
    light()
    e=E((5.6,1,4.2),(84,0,-10)); w=mat('#1b1c21',.25,coat=.7); slab(10.5,7.6,4.6,3.0,1.0,w,e); l=E((5.6,3.2,10.2),(130,0,-10)); slab(10.5,7.2,2.2,3.0,.8,w,l)
    cyl(.18,.1,mat('#ffb21a',.3,emit=3),e,(0,-1.6,2.36),bev=.01)
    for s,x,z,ry in((-1,1.4,12.2,-14),(1,9.8,12.8,14)):
        b=E((x,-2.5,z),(88,ry,s*18)); m=mat('#f5b01e',.22,coat=.8); ball(1.75,m,b,(0,1.2,0),(1,1,.82)); slab(1.25,4.4,1.25,.6,.35,m,b,(0,-1.6,-.1)); ball(1.05,mat('#1b1c21',.6),b,(-s*1.1,1.4,.9),(1,.9,.8)); cyl(.22,.1,mat('#1b1c21',.3),b,(0,-2.8,.55),bev=.01)
    shot(1.0,(.1,0),7.8,60)
if n=='move':
    reset('#ffffff',.35); cyc('#cfe9da',.7); area((-11,-14,26),(5,0,8),12,3800); area((20,-4,14),(5,0,8),4,2400,'#ffffff',18); area((2,8,30),(2,26,10),22,7000)
    phone((1.4,1,8.05),(-4,0,14),screen='green',frame='#8d8d92'); phone((12.4,1,8.05),(-4,0,-14),screen='dark',frame='#c9c9cc')
    g=mat('#1faa59',.25,coat=.7); random.seed(5)
    for i,(x,z,s) in enumerate(((4.0,11.6,.8),(6.6,12.9,1.05),(9.4,11.4,.85),(5.4,8.4,.9),(8.4,8.0,1.1),(6.8,4.9,.75))):
        e=E((x,-4-i%2,z),(86,0,random.uniform(-14,14))); m=g if i%2==0 else mat('#fbfaf6',.3,coat=.5); slab(4.0*s,2.5*s,.7*s,.9*s,.2,m,e); slab(.9*s,.9*s,.6*s,.12,.08,m,e,((-1 if i%2==0 else 1)*1.3*s,-1.2*s,0),(0,0,45))
        for q in range(3): cyl(.2*s,.1,mat('#ffffff' if i%2==0 else '#8b8b90',.4),e,((-.8+q*.8)*s,0,.37*s),bev=.01)
    shot(1.0,(.1,0),8.0,58)
if n=='prices':
    yellow(); g=mat('#e2a21c',.22,1); random.seed(3); f='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    for x,k in((-1.6,4),(2.0,8),(5.6,13)):
        for i in range(k): cyl(1.5,.34,g,None,(x+random.uniform(-.07,.07),-3+random.uniform(-.07,.07),.18+i*.36),(0,0,random.uniform(0,90)),bev=.05)
        text('₹',1.9,mat('#9a6306',.3,1),(x,-3,.18+k*.36-.14),(0,0,0),.03,f)
    phone((11.2,1,8.05),(-5,0,14),back='#20222a',frame='#888a92',cams=cams2,rough=.3)
    shot(1.0,(.1,0),7.4,58)
if n=='u15':
    yellow(); cs=[('#1d3b2a','#5c6b63'),('#20222a','#888a92'),('#8e1f2c','#b04a50')]
    for i,(b,f) in enumerate(cs): phone((2.4+i*4.6,-1+i*2.6,8.05),(-4,0,-26),back=b,frame=f,cams=cams2,rough=.35)
    shot(1.4,(.1,0),7.8,56)
