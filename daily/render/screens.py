import subprocess
F='file:///home/claude/bytebee.tech/wp-content/themes/bytebee/assets/fonts'
base=f'''<meta charset=utf-8><style>@font-face{{font-family:SG;src:url({F}/space-grotesk.woff2);font-weight:300 700}}@font-face{{font-family:IN;src:url({F}/inter.woff2);font-weight:100 900}}*{{margin:0}}body{{width:720px;height:1560px;overflow:hidden;position:relative;color:#fff;font-family:IN}}.t{{position:absolute;top:190px;width:100%;text-align:center}}.t b{{display:block;font:500 190px/1 SG;letter-spacing:-.05em}}.t i{{font:500 34px IN;font-style:normal;opacity:.85}}.p{{position:absolute;top:34px;left:342px;width:36px;height:36px;border-radius:50%;background:#000}}</style>'''
def wall(css,extra='',t='9:41',d='Thursday, 7 January'): return base+f'<body style="{css}"><div class=p></div><div class=t><i>{d}</i><b>{t}</b></div>{extra}'
W={
'amber':wall('background:radial-gradient(900px 900px at 80% 95%,#ffb400,#ff6a00 40%,#7a1d00 70%,#120400 100%)'),
'blue':wall('background:radial-gradient(1000px 1000px at 10% 100%,#7fd0ff,#2b6bff 40%,#14206e 72%,#070a24 100%)'),
'green':wall('background:radial-gradient(1000px 900px at 90% 80%,#d7ff8a,#2fbf71 38%,#0b4a3a 72%,#04140f 100%)'),
'pink':wall('background:radial-gradient(1000px 900px at 20% 85%,#ffd1c2,#ff5d7a 38%,#6b1450 72%,#180316 100%)'),
'violet':wall('background:radial-gradient(1000px 900px at 85% 95%,#e6d4ff,#8b5cff 38%,#2c1480 72%,#0a0524 100%)'),
'dark':base+'<body style="background:#050506"></body>',
}
rear=base.replace('720px;height:1560px','900px;height:620px')+'<body style="background:radial-gradient(700px 600px at 85% 110%,#ffb400,#c24a00 45%,#1a0800 85%)"><div style="position:absolute;right:70px;top:110px;text-align:right"><b style="font:500 210px/1 SG;letter-spacing:-.05em">9:41</b><br><span style="font:500 44px IN">Thu 7 Jan</span></div></body>'
for n,h in {**W,'rear':rear}.items():
    open(f'scr/{n}.html','w').write(h); s='900,620' if n=='rear' else '720,1560'
    subprocess.run(['google-chrome','--headless','--no-sandbox','--hide-scrollbars','--virtual-time-budget=1500',f'--window-size={s}',f'--screenshot=scr/{n}.png',f'scr/{n}.html'],capture_output=True)
