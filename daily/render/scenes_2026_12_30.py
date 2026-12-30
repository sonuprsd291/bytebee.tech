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
if n=='sim':
    reset('#ffffff',.35); cyc('#cfe9da',.7); area((-11,-14,26),(5,0,8),12,3800); area((20,-4,14),(5,0,8),4,2400,'#ffffff',18); area((2,8,30),(2,26,10),22,7000)
    phone((10.2,3,8.05),(-4,0,18),screen='green',frame='#8d8d92'); sim(E((2.4,-2,7.2),(84,0,-18)),1.25)
    b=E((6.4,-5,12.2),(86,0,-8)); g=mat('#1faa59',.25,coat=.7); bubble(b,.95,g); dots(b,.95,mat('#ffffff',.4),.52)
    ch=mat('#c9ccd3',.15,1)
    for i in range(6): torus(.62,.17,ch,None,(4.4+i*.86,-3.2-i*.12,5.0-abs(i-2.5)*.18),(90 if i%2 else 20,0,14)); bpy.context.object.scale=(1.25,1,1)
    shot()
if n=='ios':
    dark(); phone((8.8,3,8.05),(-4,0,-18),screen='blue',frame='#c9c9cc'); lock(E((2.6,-4,5.2),(86,0,14)),.95,'#e9e9ec','#e23b2e'); area((8,14,9),(8,26,9),9,9000,'#2b6bff'); shot()
if n=='gta':
    dark(); e=E((6.4,6,9.4),(88,0,-6)); slab(21,12.2,.7,.5,.12,mat('#0b0b0d',.3,coat=.5),e); slab(20.4,11.6,.04,.3,0,sub_img('sunset',20.4,11.6,1.25),e,(0,0,.37)); slab(2,6,.5,.3,.1,mat('#0b0b0d',.3),e,(0,-7.4,-.4))
    pad(E((8.6,-7,3.6),(62,0,12)),.72,'#1f2026'); area((6,1,5),(6,-8,0),10,1500,'#ff5a8a'); shot(1.0,(.1,0),8.0,58)
if n=='winerr':
    reset('#dbe9ff',.4); cyc('#bcd3f5',.7); area((-11,-14,26),(5,0,8),12,3600); area((20,-4,14),(5,0,8),4,2200,'#ffffff',18); area((2,8,30),(2,26,10),22,6000)
    laptop((6.2,3,0),-14,'upd',1.12); shot(1.0,(.1,0),6.2,60)
if n=='gemini':
    dark(); b=mat('#17181c',.35,.6,coat=.4)
    for i in range(4):
        e=E((7.8,2,2.0+i*3.9),(90,0,-20)); slab(12,3.5,7,.35,.12,b,e)
        for j in range(8): slab(.75,2.3,.1,.1,.03,mat('#0a0a0c',.4),e,(-4.6+j*.98,0,3.52))
        for j in range(3): cyl(.2,.1,mat('#ff3b2e' if i==2 else '#3aa0ff',.3,emit=6),e,(4.0+j*.6,.7,3.55),bev=.01)
    lock(E((1.6,-6,5.4),(86,0,12)),.8,'#ffb21a','#1b1b1f',1); area((8,14,9),(8,26,9),9,9000,'#ff3b2e'); area((-4,-22,14),(4,0,8),8,1500,'#fff0d8'); shot(1.0,(.1,0),8.2,58)
if n=='ces':
    yellow(); e=E((7.4,5,9.6),(88,0,-10)); slab(20,11.6,.6,.35,.1,mat('#101114',.25,coat=.6),e); slab(19.6,11.2,.04,.2,0,sub_img('tv',19.6,11.2,1.2),e,(0,0,.32))
    for q in(-1,1): slab(.5,4,.5,.1,.05,mat('#101114',.3),e,(q*7,-7.4,0),(0,0,q*14))
    m=mat('#f7f6f2',.25,coat=.7); k=mat('#0b0b0d',.08,coat=1); r=E((-.6,-5,0),(0,0,14)); ball(2.0,m,r,(0,0,2.6),(1,.9,1.25)); h=sub(r,(0,-.1,6.6),(86,0,0)); slab(4.6,3.5,3,1.4,.6,m,h); slab(3.8,2.4,.3,1.0,.1,k,h,(0,0,1.5))
    for q in(-1,1): cyl(.38,.1,mat('#ffb21a',.3,emit=6),h,(q*.95,0,1.68),bev=.01); slab(.8,3.0,.8,.38,.2,m,r,(q*2.35,0,2.9),(90,q*12,0))
    shot(1.0,(.1,0),8.2,58)
if n=='aivs':
    light(); 
    for x,y,z,rz,c,t in((3.0,-1,10.0,-14,'#17181c',-1),(10.6,1,6.0,14,'#3b6cff',1)):
        e=E((x,y,z),(86,0,rz)); bubble(e,1.6,mat(c,.22,coat=.8),t)
        if t<0: dots(e,1.6,mat('#ffb21a',.3,emit=1.5),.84)
        else:
            w=mat('#ffffff',.3,emit=.6)
            for a in(0,45,90,135): slab(.42,3.4 if a%90==0 else 2.0,.3,.2,.08,w,e,(0,0,.85),(0,0,a))
    shot(1.0,(.1,0),8.0,60)
if n=='metaai':
    reset('#ffffff',.35); cyc('#d9efe2',.7); area((-11,-14,26),(5,0,8),12,3800); area((20,-4,14),(5,0,8),4,2400,'#ffffff',18); area((2,8,30),(2,26,10),22,7000)
    e=E((6.0,1,10.0),(86,0,-10)); bubble(e,2.0,mat('#1faa59',.22,coat=.8)); torus(1.9,.36,mat('#3b6cff',.25,coat=.8,emit=.4),e,(0,0,1.15)); 
    t=E((6.6,-4,3.4),(86,0,-10)); slab(8.4,4.0,1.4,1.99,.35,mat('#c3c5cb',.4,coat=.4),t); cyl(1.65,1.2,mat('#ffffff',.25,coat=.6),t,(-2.1,0,.7),bev=.2); shot(1.0,(.1,0),7.8,58)
if n=='callrec':
    light(); phone((8.2,2,8.05),(-4,0,-16),screen='rec',frame='#c9c9cc',sstr=1.2); e=E((1.8,-3,5.4),(80,0,14)); cyl(2.9,1.1,mat('#ececef',.25,.7),e,bev=.25); cyl(2.2,1.0,mat('#e8322b',.22,coat=.9),e,(0,0,.5),bev=.35); shot()
if n=='original':
    yellow(); phone((8.4,3,8.05),(-4,0,-20),back='#d9d6cf',frame='#c9c9cc',cams=cams2,rough=.3); e=E((3.6,-4,8.8),(84,0,-12)); torus(3.6,.42,mat('#1b1c21',.25,.7,coat=.6),e,(0,0,0)); cyl(3.5,.25,mat('#ffffff',.01,trans=1,ior=1.12),e,bev=.08); slab(1.0,6.0,1.0,.48,.25,mat('#1b1c21',.3,coat=.6),e,(-4.6,-5.0,0),(0,0,-43)); shot(1.0,(.1,0),8.0,58)
if n=='ping':
    dark(); router(E((8.0,5,0),(0,0,-12))); pad(E((3.4,-5,4.2),(64,0,10)),.8,'#f3f1ea'); cable([(9.5,1.0,1.0),(11.5,-3,.35),(7.5,-6.5,.3),(4.2,-4.6,1.5),(3.4,-2.5,5.0)],.2,mat('#ffb21a',.4,coat=.4)); area((8,14,9),(8,26,9),9,8000,'#8b5cff'); shot(1.0,(.1,0),6.6,60)
if n=='wifi':
    light(); router(E((6.4,2,0),(0,0,-14)),'#f7f6f2','#ff3b2e'); r=mat('#1b1c21',.3,coat=.6); e=E((6.2,5.5,10.0),(90,0,-8)); shot(1.0,(.1,0),6.0,62)
if n=='win11':
    reset('#dbe9ff',.4); cyc('#1c3f8f',.6); area((-11,-14,26),(5,0,8),12,4200); area((20,-4,14),(5,0,8),4,2400,'#ffffff',18); area((2,8,30),(2,26,10),22,6000,'#6fa8ff')
    laptop((8.4,5,0),-16,'lap',1.05); e=E((1.6,-5,4.6),(80,0,14)); slab(6.2,6.2,.5,.35,.08,mat('#14261f',.45,coat=.3),e); slab(4.8,4.8,.5,.3,.12,mat('#26262a',.28,.85),e,(0,0,.45)); au=mat('#e2b04a',.2,1)
    for i in range(11):
        for s in(-1,1): slab(.28,.55,.14,.04,.02,au,e,(-2.75+i*.55,s*2.85,.28)); slab(.55,.28,.14,.04,.02,au,e,(s*2.85,-2.75+i*.55,.28))
    k=mat('#ffb21a',.25,.6,coat=.5); slab(1.0,2.6,.3,.45,.1,k,e,(.55,.2,.85),(0,0,-40)); slab(1.0,1.5,.3,.45,.1,k,e,(-.85,-.35,.85),(0,0,40)); shot(1.0,(.1,0),6.8,60)
if n=='pendrive':
    yellow(); e=E((6.2,-1,7.0),(82,0,-24)); q=sub(e,(0,0,0),(0,0,38)); slab(4.6,10.5,1.7,1.1,.35,mat('#1b1c21',.3,coat=.6),q,(0,-1.6,0)); slab(3.4,3.8,1.15,.12,.05,mat('#d5d5d8',.18,1),q,(0,5.4,0))
    for x in(-.75,.75): slab(.7,.7,.1,.06,.01,mat('#26262a',.5),q,(x,5.7,.56))
    cyl(.3,.1,mat('#ff3b2e',.3,emit=6),q,(0,2.6,.86),bev=.02); torus(1.0,.2,mat('#d5d5d8',.18,1),q,(0,-7.4,0),(0,0,0)); shot(1.0,(.1,0),7.4,58)
if n=='aiphone':
    dark(); phone((9.0,3,8.05),(-4,0,18),back='#17171a',frame='#9a9aa0',cams=cams2,rough=.3); e=E((2.6,-2,7.6),(86,0,-12)); m=mat('#8b5cff',.2,coat=.8,emit=1.6); w=mat('#ffb21a',.2,coat=.8,emit=1.6)
    def star(p,s,m): 
        for a in(0,90): slab(.9*s,7*s,.8*s,.44*s,.2*s,m,p,(0,0,0),(0,0,a))
        ball(1.35*s,m,p,(0,0,0),(1,1,.7))
    star(e,1.0,m); star(sub(e,(3.6,4.4,0)),.45,w); star(sub(e,(-3.4,-4.6,0)),.35,w); area((8,14,9),(8,26,9),9,9000,'#8b5cff'); shot()
if n=='gamephone':
    dark(); e=phone((6.6,1,7.6),(-4,0,-10),screen='game',frame='#3a3b42',sstr=1.2,scale=.98); e.rotation_mode='XYZ'; M=e.matrix_basis.copy()
    from mathutils import Matrix
    bpy.context.view_layer.update(); e.matrix_world=e.matrix_world@Matrix.Rotation(R(90),4,'Z')
    f=E((6.6,.6,7.6),(86,0,-10)); k=mat('#17181c',.4,coat=.5)
    for q in(-1,1):
        g=sub(f,(q*9.6,-.2,.2)); slab(3.6,8.4,2.2,1.6,.6,k,g); cyl(.95,.8,mat('#2a2b31',.4),g,(0,1.8,1.3),bev=.15)
        for i in range(4):
            a=R(90*i); cyl(.33,.4,mat(('#ffb21a','#ff5a6a','#4aa8ff','#36d07a')[i],.25,coat=.8),g,(math.cos(a)*.75,-1.6+math.sin(a)*.75,1.2),bev=.06)
    area((8,14,9),(8,26,9),9,9000,'#ff3b6a'); shot(1.0,(.13,0),7.6,54)
if n=='ram':
    light(); phone((10.4,3,8.05),(-4,0,18),back='#8e1f2c',frame='#b04a50',cams=cams2,rough=.35); e=E((2.8,-3,6.6),(80,0,-16)); slab(9.6,4.8,.35,.2,.05,mat('#0f4a35',.4,coat=.4),e); c=mat('#17181c',.35,coat=.3); au=mat('#e2b04a',.2,1)
    for i in range(4): slab(1.7,2.6,.4,.12,.05,c,e,(-3.5+i*2.33,.6,.34))
    for i in range(18): slab(.32,.7,.06,.04,.01,au,e,(-4.4+i*.518,-2.0,.2))
    shot(1.0,(.1,0),7.6,58)
