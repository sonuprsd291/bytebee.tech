exec(open('/tmp/r3d/s2.py').read().split("if n=='pbank'")[0])
def sub(p,loc,rot=(0,0,0)):
    e=E(loc,rot); e.parent=p; return e
def lock(e,s=1,body='#1b1b1f',acc='#ffb21a',op=0):
    slab(7*s,6*s,2.2*s,1.0*s,.3*s,mat(body,.25,.9,coat=.5),e); g=mat('#dcdce0',.12,1); k=sub(e,(0,op*1.6*s,0),(0,op*0,0)); torus(2.2*s,.48*s,g,k,(0,4.4*s,0))
    for x in(-2.2,2.2):
        if op and x>0: cyl(.48*s,1.0*s,g,k,(x*s,4.0*s,0),(90,0,0))
        else: cyl(.48*s,2.6*s+op*1.6*s,g,k,(x*s,3.4*s-op*.8*s,0),(90,0,0))
    a=mat(acc,.25,1); cyl(.8*s,.3*s,a,e,(0,.4*s,1.12*s)); slab(.55*s,1.9*s,.3*s,.2*s,.05*s,a,e,(0,-.8*s,1.12*s))
def bubble(e,s,m,tail=-1,w=5.2,h=3.6):
    slab(w*s,h*s,1.0*s,1.1*s,.28*s,m,e); slab(1.2*s,1.2*s,.8*s,.15*s,.1*s,m,e,(tail*w*.32*s,-h*.48*s,0),(0,0,45))
def dots(e,s,m,z):
    for q in(-1,0,1): cyl(.3*s,.12,m,e,(q*1.15*s,0,z),bev=.01)
def laptop(loc,rz,scr,s=1.0,col='#b9bbc2',k=1.1):
    e=E(loc,(0,0,rz)); m=mat(col,.3,.9); slab(15*s,10*s,.5*s,.6*s,.12,m,e,(0,-5*s,.3*s)); slab(13*s,4.6*s,.06,.2,.02,mat('#17181c',.6),e,(0,-3.2*s,.57*s)); slab(4.6*s,2.8*s,.05,.25,.02,mat('#a5a7ae',.3,.8),e,(0,-7.6*s,.57*s))
    for r in range(4):
        for c in range(13): slab(.84*s,.86*s,.08,.12,.02,mat('#2a2b31',.5),e,((-5.95+c*.99)*s,(-1.6-r*1.02)*s,.63*s))
    q=sub(e,(0,.2*s,.5*s),(78,0,0)); slab(15*s,9.8*s,.35*s,.6*s,.1,m,q,(0,4.9*s,0)); slab(14.7*s,9.5*s,.06,.5*s,.02,mat('#050506',.1,coat=1),q,(0,4.9*s,.19*s)); slab(14.1*s,8.9*s,.02,.25*s,0,sub_img(scr,14.1*s,8.9*s,k),q,(0,4.9*s,.235*s)); return e
def sub_img(scr,w,h,k): return imgmat(f'/tmp/r3d/scr/{scr}.png',w,h,k)
def sim(e,s=1,col='#f3f1ea'):
    slab(5.4*s,7.2*s,.3*s,.6*s,.08*s,mat(col,.35,coat=.3),e); g=mat('#f0b437',.35,.25,coat=.5); d=mat('#6b4306',.5); slab(3.4*s,2.8*s,.16*s,.4*s,.04,g,e,(0,-1*s,.2*s))
    for x in(-.8,.8): slab(.08*s,2.7*s,.05,.02,0,d,e,(x*s,-1*s,.3*s))
    for y in(-1.5,-.5):
        for q in(-1,1): slab(.86*s,.08*s,.05,.02,0,d,e,(q*1.24*s,y*s,.3*s))
def router(e,col='#1b1c21',led='#36d07a'):
    m=mat(col,.35,coat=.5); slab(13,8,1.8,1.4,.35,m,e,(0,0,1.2))
    for x in(-5.2,-1.8,1.8,5.2):
        a=sub(e,(x,3.7,1.4),(0,(x/5.2)*9,0)); slab(.95,.6,9.5,.28,.12,m,a,(0,0,4.8)); ball(.62,m,a,(0,0,0))
    for i in range(5): cyl(.16,.06,mat(led,.3,emit=5),e,(-1.6+i*.8,-4.02,1.2),(90,0,0),bev=.005)
def pad(e,s=1,col='#f3f1ea',acc='#ffb21a'):
    m=mat(col,.35,coat=.4); k=mat('#17181c',.4,coat=.4); slab(8.4*s,5*s,2.0*s,1.9*s,.7*s,m,e)
    for q in(-1,1): slab(3.3*s,7*s,1.9*s,1.5*s,.7*s,m,e,(q*4.1*s,-1.6*s,0),(0,0,q*17))
    for x,y in((-3.9,.8),(1.7,-1.4)): cyl(1.2*s,.3*s,k,e,(x*s,y*s,1.0*s)); cyl(.85*s,.9*s,k,e,(x*s,y*s,1.4*s),bev=.12*s); torus(.8*s,.1*s,k,e,(x*s,y*s,1.85*s))
    for a in(0,90): slab(2.1*s,.7*s,.4*s,.15*s,.08*s,k,e,(-1.7*s,-1.4*s,1.05*s),(0,0,a))
    for i,c in enumerate(('#ffb21a','#ff5a6a','#4aa8ff','#36d07a')):
        a=R(90*i); cyl(.48*s,.45*s,mat(c,.25,coat=.8),e,((3.9+math.cos(a)*1.05)*s,(.8+math.sin(a)*1.05)*s,1.1*s),bev=.1*s)
    cyl(.5*s,.2*s,mat(acc,.3,emit=2),e,(0,1.2*s,1.02*s),bev=.03)
if n=='newrules':
    reset('#ffffff',.35); cyc('#e9553f',.7); area((-11,-14,26),(5,0,8),12,3800); area((20,-4,14),(5,0,8),4,2400,'#ffffff',18); area((2,8,30),(2,26,10),22,6000)
    phone((10.6,3,8.05),(-4,0,-16),screen='amber',frame='#8d8d92')
    e=E((3.2,-2,7.4),(84,0,14)); slab(9.6,10.4,.9,1.0,.25,mat('#fbf8f0',.4,coat=.4),e); slab(9.6,2.9,1.1,.9,.25,mat('#17181c',.35,coat=.5),e,(0,3.8,.1)); st=mat('#d5d7dc',.15,1)
    for x in(-2.6,2.6): cyl(.36,2.4,st,e,(x,5.4,.4),(90,0,0))
    g=mat('#d9d4c6',.6)
    for r in range(4):
        for c in range(5): slab(1.1,1.0,.1,.22,.03,g,e,(-3.2+c*1.6,1.35-r*1.45,.47))
    y=mat('#ffb21a',.25,coat=.8); slab(1.5,4.0,.9,.5,.2,y,e,(-1.0,-1.9,1.2),(0,0,45)); slab(1.5,6.6,.9,.5,.2,y,e,(1.5,-.8,1.2),(0,0,-38))
    shot(1.0,(.1,0),7.8,58)
