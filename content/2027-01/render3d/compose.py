import subprocess,sys,base64
from PIL import Image
F='file:///home/claude/bytebee.tech/wp-content/themes/bytebee/assets/fonts'; O='/home/claude/bytebee.tech/content/2027-01/images'
P={'iqoo':('iqoo-16-launch-date-in-india','Launch date','iQOO<br>16','7 January, India',0),
'oneplus':('oneplus-16-launch-date-in-india','India launch','OnePlus<br>16','Is it coming at all?',0),
'upcoming':('upcoming-phones-in-india','January 2027','Phones<br>to watch','',1),
'xiaomi':('xiaomi-18-pro-price-in-india','Expected price','Xiaomi<br>18 Pro','7 January, India',1),
'budget':('best-phones-under-20000','Buying guide','Under<br>₹20,000','Phones worth buying',1),
'oppo':('oppo-reno-17-pro-launch-date-in-india','India line-up','Oppo<br>Reno 17','What about the Pro?',1),
'battery':('silicon-carbon-battery-vs-lithium-ion','Explained','Silicon<br>carbon','vs lithium-ion',0)}
for n in sys.argv[1:]:
    slug,k,t,s,dk=P[n]; fg='#0c0c0d' if dk else '#fff'; ac='#0c0c0d' if n in('upcoming','budget') else ('#a86e00' if dk else '#ffc21a')
    fs=88 if n in('upcoming','budget') else 98
    h=f'''<meta charset=utf-8><style>@font-face{{font-family:SG;src:url({F}/space-grotesk.woff2);font-weight:300 700}}@font-face{{font-family:IN;src:url({F}/inter.woff2);font-weight:100 900}}*{{margin:0}}body{{width:1200px;height:630px;overflow:hidden;position:relative;color:{fg}}}img{{position:absolute;width:1200px;height:630px}}
.k{{position:absolute;left:64px;top:62px;font:600 25px IN;color:{ac}}}.b{{position:absolute;left:60px;bottom:62px}}h1{{font:600 {fs}px/.94 SG;letter-spacing:-.05em}}p{{font:500 28px IN;margin:22px 0 0 4px;opacity:.82}}</style><img src="file:///tmp/r3d/out/{n}.png"><div class=k>{k}</div><div class=b><h1>{t}</h1>{f"<p>{s}</p>" if s else ""}</div>'''
    open(f'/tmp/r3d/{n}.html','w').write(h)
    subprocess.run(['google-chrome','--headless','--no-sandbox','--hide-scrollbars','--allow-file-access-from-files','--virtual-time-budget=2000','--window-size=1200,630','--force-device-scale-factor=1',f'--user-data-dir=/tmp/r3d/cd{n}',f'--screenshot=/tmp/r3d/{n}_f.png',f'file:///tmp/r3d/{n}.html'],capture_output=True,check=True)
    Image.open(f'/tmp/r3d/{n}_f.png').convert('RGB').save(f'{O}/{slug}-3d.jpg',quality=92,optimize=True,progressive=True)
