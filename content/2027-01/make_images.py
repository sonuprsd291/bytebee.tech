import subprocess,os,tempfile
d=os.path.dirname(os.path.abspath(__file__)); F=os.path.abspath(d+'/../../wp-content/themes/bytebee/assets/fonts')
def phone(x,y,r,inner,w=230,h=470,f='#1d1d21'):
    return f'<g transform="translate({x} {y}) rotate({r})"><rect x="{-w/2}" y="{-h/2}" width="{w}" height="{h}" rx="34" fill="{f}" stroke="var(--s)" stroke-width="5"/>{inner}</g>'
def lens(x,y,r=27): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#0c0c0d" stroke="var(--a)" stroke-width="5"/><circle cx="{x}" cy="{y}" r="{r*.38}" fill="var(--a)" opacity=".55"/>'
bolt='<path d="M18 -20 L-34 70 H2 L-14 150 L46 46 H8 Z" fill="var(--a)"/>'
scr='<rect x="-97" y="-217" width="194" height="434" rx="22" fill="#2a2a2f"/>'
q='<text x="0" y="75" text-anchor="middle" font-size="210" font-weight="700" fill="var(--a)" font-family="SG">?</text>'
def cal(x,y,r):
    c=''.join(f'<rect x="{-115+i%5*48}" y="{-60+i//5*48}" width="36" height="36" rx="8" fill="{"var(--a)" if i in(3,5) else "#34343a"}"/>' for i in range(20))
    return f'<g transform="translate({x} {y}) rotate({r})"><rect x="-145" y="-150" width="290" height="300" rx="28" fill="#1d1d21" stroke="var(--s)" stroke-width="5"/><rect x="-145" y="-150" width="290" height="62" rx="28" fill="var(--a)"/>{c}</g>'
def bat(x,y,r,n,col):
    c=''.join(f'<rect x="-72" y="{128-i*62}" width="144" height="50" rx="10" fill="{col}"/>' for i in range(n))
    return f'<g transform="translate({x} {y}) rotate({r})"><rect x="-38" y="-226" width="76" height="30" rx="10" fill="var(--s)"/><rect x="-95" y="-200" width="190" height="400" rx="30" fill="#1d1d21" stroke="var(--s)" stroke-width="6"/>{c}</g>'
def tag(x,y,r): return f'<g transform="translate({x} {y}) rotate({r})"><path d="M-80 -150 H80 A24 24 0 0 1 104 -126 V130 A24 24 0 0 1 80 154 H-80 A24 24 0 0 1 -104 130 V-126 A24 24 0 0 1 -80 -150Z" fill="#0c0c0d"/><circle cx="0" cy="-108" r="17" fill="var(--a)"/><text x="0" y="82" text-anchor="middle" font-size="170" font-weight="800" fill="var(--a)" font-family="IN">₹</text></g>'
rear='<rect x="-90" y="-210" width="180" height="150" rx="24" fill="#0c0c0d" stroke="var(--a)" stroke-width="4"/><text x="28" y="-118" text-anchor="middle" font-size="42" font-weight="700" fill="var(--a)" font-family="SG">9:41</text>'
P=[
('iqoo-16-launch-date-in-india','Launch date','iQOO 16','India launch: 7 January',0,phone(120,330,-12,lens(-55,-160)+lens(20,-160)+lens(-55,-88)+bolt)+phone(1080,330,12,scr+bolt)),
('oneplus-16-launch-date-in-india','Is it coming?','OnePlus 16','India launch: not confirmed',0,phone(120,330,-12,q)+phone(1080,330,12,scr+q)),
('upcoming-phones-in-india','January 2027','Upcoming<br>phones','Confirmed India dates',1,cal(125,320,-10)+phone(1080,330,12,scr+lens(0,-180,9))),
('xiaomi-18-pro-price-in-india','Expected price','Xiaomi<br>18 Pro','India launch: 7 January',0,phone(120,330,-12,rear)+phone(1080,330,12,scr+'<text x="0" y="55" text-anchor="middle" font-size="150" font-weight="800" fill="var(--a)" font-family="IN">₹</text>')),
('best-phones-under-20000','Buying guide','Best phones','<b>under ₹20,000</b>',1,tag(125,320,-10)+phone(1040,370,16,scr)+phone(1130,320,8,lens(-55,-160)+lens(-55,-88))),
('oppo-reno-17-pro-launch-date-in-india','India line-up','Oppo<br>Reno 17','Is the Pro coming?',0,phone(120,330,-12,lens(-48,-150,34)+lens(-48,-62,34)+lens(38,-106,24))+phone(1080,330,12,scr+q)),
('silicon-carbon-battery-vs-lithium-ion','Explained','Silicon-carbon','<b>vs lithium-ion</b>',0,bat(120,325,-10,4,'#6e6e73')+bat(1080,325,10,5,'var(--a)')),
]
for slug,k,t,s,y,art in P:
    v='--bg:#ffc21a;--fg:#0c0c0d;--a:#ffc21a;--s:#0c0c0d;--cb:#0c0c0d;--cf:#ffc21a;--hx:#0c0c0d' if y else '--bg:#0c0c0d;--fg:#fff;--a:#ffc21a;--s:#4a4a52;--cb:#ffc21a;--cf:#0c0c0d;--hx:#ffc21a'
    size=min(104,int(560/max(len(x) for x in t.split('<br>'))/.56))
    h=f'''<meta charset=utf-8><style>@font-face{{font-family:SG;src:url(file://{F}/space-grotesk.woff2);font-weight:300 700}}@font-face{{font-family:IN;src:url(file://{F}/inter.woff2);font-weight:100 900}}
*{{margin:0;box-sizing:border-box}}body{{{v};width:1200px;height:630px;background:var(--bg);overflow:hidden;position:relative}}svg{{position:absolute;inset:0}}
.c{{position:absolute;left:310px;width:580px;top:0;height:630px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:var(--fg)}}
.k{{background:var(--cb);color:var(--cf);font:700 25px IN;padding:11px 24px;border-radius:99px;margin-bottom:28px}}h1{{font:700 {size}px/1 SG;letter-spacing:-.035em;white-space:nowrap}}
p{{font:600 34px/1.2 IN;margin-top:26px;opacity:.9}}p b{{font:700 60px/1 SG;letter-spacing:-.03em}}.l{{position:absolute;bottom:34px;font:700 26px SG}}.l i{{font-style:normal;color:{'#0c0c0d' if y else '#ffc21a'}}}</style>
<svg width=1200 height=630><defs><pattern id=h width=84 height=145.5 patternUnits=userSpaceOnUse><path d="M42 0V24.2L0 48.5V97L42 121.2V145.5M42 24.2L84 48.5V97L42 121.2" fill=none stroke="var(--hx)" stroke-width=2 opacity=".1"/></pattern></defs><rect width=1200 height=630 fill="url(#h)"/>{art}</svg>
<div class=c><span class=k>{k}</span><h1>{t}</h1><p>{s}</p><div class=l>byte<i>bee</i>.tech</div></div>'''
    with tempfile.TemporaryDirectory() as tmp:
        open(tmp+'/a.html','w').write(h)
        subprocess.run(['google-chrome','--headless','--no-sandbox','--hide-scrollbars','--allow-file-access-from-files','--virtual-time-budget=2000','--window-size=1200,630',f'--screenshot={tmp}/a.png',f'file://{tmp}/a.html'],check=True,capture_output=True)
        from PIL import Image; im=Image.open(tmp+'/a.png').convert('RGB'); print(slug,im.size); im.crop((0,0,1200,630)).save(f'{d}/images/{slug}.jpg',quality=90,optimize=True)
