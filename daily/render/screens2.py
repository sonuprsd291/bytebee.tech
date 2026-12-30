from PIL import Image,ImageDraw,ImageFilter
import math
def lp(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
def rad(w,h,cx,cy,r,st):
    im=Image.new('RGB',(w//4,h//4)); p=im.load()
    for y in range(h//4):
        for x in range(w//4):
            t=min(1,math.hypot(x*4-cx,y*4-cy)/r)
            for i in range(len(st)-1):
                if t<=st[i+1][0]: p[x,y]=lp(st[i][1],st[i+1][1],(t-st[i][0])/(st[i+1][0]-st[i][0])); break
    return im.resize((w,h),Image.BICUBIC)
w=rad(1600,1000,1300,1100,1500,[(0,(150,220,255)),(.35,(43,107,255)),(.7,(20,32,110)),(1,(7,10,36))]); w.save('scr/lap.png')
u=rad(1600,1000,800,500,1200,[(0,(20,90,200)),(1,(8,50,140))]); d=ImageDraw.Draw(u)
for i in range(8):
    a=i*math.pi/4; x,y=800+90*math.cos(a),420+90*math.sin(a); r=8+i*2.2; d.ellipse((x-r,y-r,x+r,y+r),fill=(255,255,255))
d.rounded_rectangle((450,640,1150,668),14,fill=(20,60,140)); d.rounded_rectangle((450,640,1143,668),14,fill=(255,178,26)); u.save('scr/upd.png')
s=rad(1600,900,1100,620,1300,[(0,(255,236,170)),(.12,(255,190,80)),(.35,(255,94,98)),(.65,(140,40,130)),(1,(30,12,60))]); d=ImageDraw.Draw(s)
d.rectangle((0,700,1600,900),fill=(28,10,48))
for i in range(12): d.rectangle((820-i*6+280-200,712+i*14,1380-280+200+i*6-40,718+i*14),fill=(255,150,90))
def palm(x,b,h):
    d.line([(x,b),(x+18,b-h)],fill=(20,8,36),width=14)
    for a in range(-170,20,24):
        q=[(x+18,b-h)]
        for t in range(1,8): q.append((x+18+math.cos(math.radians(a))*t*24,b-h+math.sin(math.radians(a))*t*24+t*t*3))
        d.line(q,fill=(20,8,36),width=13)
palm(260,720,360); palm(470,720,250); palm(1420,720,420); s.save('scr/sunset.png')
t=rad(1600,900,300,950,1500,[(0,(255,230,150)),(.3,(255,150,40)),(.55,(200,40,110)),(.8,(50,20,120)),(1,(8,6,34))]); t.save('scr/tv.png')
r=Image.new('RGB',(720,1560),(5,5,6)); d=ImageDraw.Draw(r); import random; random.seed(4)
for i in range(29):
    h=30+abs(math.sin(i*.7)*150)+random.random()*70; x=60+i*21; d.rounded_rectangle((x,620-h/1.4,x+11,620+h/1.4),5,fill=(255,90,80) if i<18 else (90,90,96))
d.ellipse((255,1080,465,1290),outline=(255,255,255),width=10); d.ellipse((277,1102,443,1268),fill=(240,50,45)); r.save('scr/rec.png')
g=rad(1560,720,1300,700,1500,[(0,(255,200,90)),(.3,(255,70,60)),(.65,(90,20,120)),(1,(8,6,30))]); g.rotate(90,expand=True).save('scr/game.png')
